const crypto = require('crypto');

const AUTH_COOKIE_NAME = 'ef_token';
const CSRF_COOKIE_NAME = 'csrf_token';

const isProduction = () => process.env.NODE_ENV === 'production';

const ALLOWED_SAME_SITE = new Set(['lax', 'strict', 'none']);

function getCookieBaseOptions() {
  const rawSameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase();
  const sameSite = ALLOWED_SAME_SITE.has(rawSameSite) ? rawSameSite : 'lax';
  const secureEnv = process.env.COOKIE_SECURE;
  const secure =
    typeof secureEnv === 'string'
      ? secureEnv.toLowerCase() === 'true'
      : isProduction() || sameSite === 'none';

  return {
    sameSite,
    secure,
    path: '/',
  };
}

function getAuthCookieMaxAgeMs() {
  const raw = process.env.JWT_EXPIRES_IN || '7d';
  const match = /^(\d+)([smhd])$/.exec(raw.trim());
  if (!match) return 7 * 24 * 60 * 60 * 1000;

  const value = Number(match[1]);
  const unit = match[2];
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };
  return value * multipliers[unit];
}

function generateCsrfToken() {
  return crypto.randomBytes(32).toString('hex');
}

function setAuthCookie(res, token) {
  res.cookie(AUTH_COOKIE_NAME, token, {
    ...getCookieBaseOptions(),
    httpOnly: true,
    maxAge: getAuthCookieMaxAgeMs(),
  });
}

function setCsrfCookie(res, token = generateCsrfToken()) {
  res.cookie(CSRF_COOKIE_NAME, token, {
    ...getCookieBaseOptions(),
    httpOnly: false,
    maxAge: 24 * 60 * 60 * 1000,
  });
  return token;
}

function clearAuthCookies(res) {
  const base = getCookieBaseOptions();
  res.clearCookie(AUTH_COOKIE_NAME, { ...base, httpOnly: true });
  res.clearCookie(CSRF_COOKIE_NAME, { ...base, httpOnly: false });
}

module.exports = {
  AUTH_COOKIE_NAME,
  CSRF_COOKIE_NAME,
  generateCsrfToken,
  setAuthCookie,
  setCsrfCookie,
  clearAuthCookies,
};
