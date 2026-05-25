const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const ApiError = require('../utils/apiError');

function getSecret() {
  if (!process.env.JWT_SECRET) {
    throw new ApiError(500, 'JWT secret not configured');
  }
  return process.env.JWT_SECRET;
}

function signAccessToken(user) {
  const jti = crypto.randomUUID();
  return jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      email: user.email,
      jti,
      typ: 'access'
    },
    getSecret(),
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
      issuer: process.env.JWT_ISSUER || 'nexora-api',
      audience: process.env.JWT_AUDIENCE || 'nexora-client'
    }
  );
}

function verifyAccessToken(token) {
  return jwt.verify(token, getSecret(), {
    issuer: process.env.JWT_ISSUER || 'nexora-api',
    audience: process.env.JWT_AUDIENCE || 'nexora-client'
  });
}

module.exports = {
  signAccessToken,
  verifyAccessToken
};
