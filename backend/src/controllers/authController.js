const { body } = require("express-validator");
const User = require("../models/User");
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  compareTokenHash,
  refreshCookieOptions,
} = require("../utils/tokens");

const signupValidators = [
  body("name").trim().isLength({ min: 2, max: 80 }).withMessage("Name must be 2–80 characters"),
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

const loginValidators = [
  body("email").isEmail().withMessage("Valid email required").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

async function issueTokens(user, res) {
  const accessToken = signAccessToken(user);
  const { token: refreshToken } = signRefreshToken(user);

  user.refreshTokenHash = await hashToken(refreshToken);
  await user.save({ validateBeforeSave: false });

  res.cookie("refreshToken", refreshToken, refreshCookieOptions());

  return {
    accessToken,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    },
  };
}

async function signup(req, res) {
  try {
    const { name, email, password } = req.body;

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const user = await User.create({ name, email, password });
    const payload = await issueTokens(user, res);

    return res.status(201).json({
      success: true,
      message: "Account created successfully.",
      ...payload,
    });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({
      success: false,
      message: "Could not create account. Please try again.",
    });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password +refreshTokenHash");
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const payload = await issueTokens(user, res);

    return res.json({
      success: true,
      message: "Logged in successfully.",
      ...payload,
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({
      success: false,
      message: "Login failed. Please try again.",
    });
  }
}

async function refresh(req, res) {
  try {
    const token = req.cookies?.refreshToken;
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Refresh token missing. Please log in again.",
        code: "REFRESH_MISSING",
      });
    }

    let payload;
    try {
      payload = verifyRefreshToken(token);
    } catch {
      res.clearCookie("refreshToken", refreshCookieOptions());
      return res.status(401).json({
        success: false,
        message: "Refresh token invalid or expired. Please log in again.",
        code: "REFRESH_INVALID",
      });
    }

    const user = await User.findById(payload.sub).select("+refreshTokenHash");
    if (!user || !user.refreshTokenHash) {
      res.clearCookie("refreshToken", refreshCookieOptions());
      return res.status(401).json({
        success: false,
        message: "Session revoked. Please log in again.",
        code: "REFRESH_REVOKED",
      });
    }

    const valid = await compareTokenHash(token, user.refreshTokenHash);
    if (!valid) {
      // Possible token reuse / theft → revoke
      user.refreshTokenHash = null;
      await user.save({ validateBeforeSave: false });
      res.clearCookie("refreshToken", refreshCookieOptions());
      return res.status(401).json({
        success: false,
        message: "Refresh token mismatch. Session revoked.",
        code: "REFRESH_REUSE",
      });
    }

    // Rotate refresh token on each use
    const result = await issueTokens(user, res);

    return res.json({
      success: true,
      message: "Token refreshed.",
      accessToken: result.accessToken,
      user: result.user,
    });
  } catch (err) {
    console.error("Refresh error:", err);
    return res.status(500).json({
      success: false,
      message: "Could not refresh token.",
    });
  }
}

async function logout(req, res) {
  try {
    const token = req.cookies?.refreshToken;
    if (token) {
      try {
        const payload = verifyRefreshToken(token);
        const user = await User.findById(payload.sub).select("+refreshTokenHash");
        if (user) {
          user.refreshTokenHash = null;
          await user.save({ validateBeforeSave: false });
        }
      } catch {
        // ignore invalid cookie on logout
      }
    }

    res.clearCookie("refreshToken", refreshCookieOptions());
    return res.json({ success: true, message: "Logged out successfully." });
  } catch (err) {
    console.error("Logout error:", err);
    return res.status(500).json({
      success: false,
      message: "Logout failed.",
    });
  }
}

async function me(req, res) {
  return res.json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      createdAt: req.user.createdAt,
    },
  });
}

async function dashboard(req, res) {
  return res.json({
    success: true,
    message: `Welcome to your dashboard, ${req.user.name}!`,
    stats: {
      projects: 3,
      tasksCompleted: 12,
      notifications: 2,
    },
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
    },
  });
}

module.exports = {
  signupValidators,
  loginValidators,
  signup,
  login,
  refresh,
  logout,
  me,
  dashboard,
};
