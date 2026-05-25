const ApiError = require('../utils/apiError');
const { signAccessToken, verifyAccessToken } = require('../services/tokenService');
const { logSecurityEvent } = require('../services/auditLogService');

function signToken(user) {
  return signAccessToken(user);
}

function setAuthCookie(res, token) {
  res.cookie('nexora_token', token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 24 * 60 * 60 * 1000,
    domain: process.env.COOKIE_DOMAIN || undefined,
    path: '/'
  });
}

function authenticate(req, _res, next) {
  try {
    const token = req.cookies.nexora_token;
    if (!token) {
      throw new ApiError(401, 'Authentication required');
    }

    const decoded = verifyAccessToken(token);
    req.user = {
      id: decoded.sub,
      role: decoded.role,
      email: decoded.email,
      jti: decoded.jti
    };
    return next();
  } catch (_err) {
    logSecurityEvent('auth_failed', {
      ip: req.ip,
      ua: req.get('user-agent') || 'unknown'
    });
    return next(new ApiError(401, 'Invalid or expired session'));
  }
}

function checkRole(allowedRoles = []) {
  return (req, _res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(new ApiError(403, 'Insufficient role permissions'));
    }
    return next();
  };
}

function enforceProductCategoryRole(req, _res, next) {
  const { category } = req.body;
  if (category === 'discord_bot' && req.user?.role !== 'admin') {
    return next(new ApiError(403, 'Only admin can create discord bot products'));
  }
  return next();
}

module.exports = {
  signToken,
  setAuthCookie,
  authenticate,
  checkRole,
  enforceProductCategoryRole
};
