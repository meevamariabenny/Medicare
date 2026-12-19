const jwt = require("jsonwebtoken");
const AppError = require("./AppError");

const JWT_ALGORITHM = "HS256";

/**
 * Reads JWT_SECRET from environment variables.
 * Never falls back to a hardcoded secret and never logs the secret value.
 */
function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || typeof secret !== "string" || secret.trim().length === 0) {
    throw new AppError("Server authentication is not configured", 500);
  }

  return secret;
}

/**
 * Signs a short-lived authentication JWT containing only the user's ID (sub).
 */
function signAuthToken(userId) {
  const secret = getJwtSecret();
  const expiresIn = process.env.JWT_EXPIRES_IN || "1d";

  return jwt.sign({ sub: String(userId) }, secret, {
    algorithm: JWT_ALGORITHM,
    expiresIn,
  });
}

/**
 * Verifies a JWT using HS256 and returns its decoded payload.
 */
function verifyAuthToken(token) {
  const secret = getJwtSecret();
  return jwt.verify(token, secret, { algorithms: [JWT_ALGORITHM] });
}

module.exports = {
  signAuthToken,
  verifyAuthToken,
};
