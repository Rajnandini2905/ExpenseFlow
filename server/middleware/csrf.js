const crypto = require('crypto');
const AppError = require('../utils/AppError');
const { CSRF_COOKIE_NAME } = require('../utils/cookies');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

function tokensMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Double-submit CSRF protection for state-changing endpoints.
 * Clients must include the csrf_token cookie value in the X-CSRF-Token header.
 */
function csrfProtection(req, _res, next) {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
  const headerToken = req.get('X-CSRF-Token');

  if (!cookieToken || !headerToken || !tokensMatch(cookieToken, headerToken)) {
    return next(new AppError('Invalid or missing CSRF token. Please refresh and try again.', 403));
  }

  return next();
}

module.exports = csrfProtection;
