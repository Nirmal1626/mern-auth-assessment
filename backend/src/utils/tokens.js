const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

function signAccessToken(user) {
  return jwt.sign(
    { sub: user._id.toString(), email: user.email, name: user.name },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRES || "15m" }
  );
}

function signRefreshToken(user) {
  // jti helps uniquely identify this refresh token instance
  const jti = crypto.randomBytes(16).toString("hex");
  const token = jwt.sign(
    { sub: user._id.toString(), jti },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES || "7d" }
  );
  return { token, jti };
}

function verifyAccessToken(token) {
  return jwt.verify(token, process.env.JWT_ACCESS_SECRET);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, process.env.JWT_REFRESH_SECRET);
}

async function hashToken(token) {
  return bcrypt.hash(token, 10);
}

async function compareTokenHash(token, hash) {
  if (!token || !hash) return false;
  return bcrypt.compare(token, hash);
}

function refreshCookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  const secure =
    process.env.COOKIE_SECURE === "true" ||
    (isProd && process.env.COOKIE_SECURE !== "false");

  return {
    httpOnly: true,
    secure,
    // cross-site SPA + API (Vercel + Render) need SameSite=None + Secure
    sameSite: secure ? "none" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/auth",
  };
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  hashToken,
  compareTokenHash,
  refreshCookieOptions,
};
