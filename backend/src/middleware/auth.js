const { verifyAccessToken } = require("../utils/tokens");
const User = require("../models/User");

async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
      return res.status(401).json({
        success: false,
        message: "Access token missing. Please log in.",
      });
    }

    const payload = verifyAccessToken(token);
    const user = await User.findById(payload.sub).select("-password -refreshTokenHash");

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists.",
      });
    }

    req.user = user;
    next();
  } catch (err) {
    const expired = err.name === "TokenExpiredError";
    return res.status(401).json({
      success: false,
      message: expired
        ? "Access token expired. Refresh and try again."
        : "Invalid access token.",
      code: expired ? "ACCESS_TOKEN_EXPIRED" : "ACCESS_TOKEN_INVALID",
    });
  }
}

module.exports = { requireAuth };
