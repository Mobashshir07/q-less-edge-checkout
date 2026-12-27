const crypto = require("node:crypto");
const config = require("../config");

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  // timingSafeEqual throws when buffer lengths differ.
  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function requireAdminKey(req, res, next) {
  const providedKey = req.get("x-admin-api-key") || "";

  if (!safeEqual(providedKey, config.adminApiKey)) {
    return res.status(401).json({
      error: {
        code: "UNAUTHORIZED",
        message: "A valid admin API key is required."
      }
    });
  }

  next();
}

module.exports = requireAdminKey;
