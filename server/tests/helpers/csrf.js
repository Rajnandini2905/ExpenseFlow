const request = require('supertest');

function extractCookie(setCookieHeaders = [], name) {
  const target = setCookieHeaders.find((line) => line.startsWith(`${name}=`));
  if (!target) return null;
  const valuePart = target.split(';')[0];
  return valuePart.slice(name.length + 1);
}

function buildCookieHeader(cookies = {}) {
  return Object.entries(cookies)
    .filter(([, val]) => Boolean(val))
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

async function getCsrfSession(app) {
  const res = await request(app).get('/api/auth/csrf');
  const csrfToken = extractCookie(res.headers['set-cookie'], 'csrf_token');
  return {
    csrfToken,
    cookieHeader: buildCookieHeader({ csrf_token: csrfToken }),
  };
}

module.exports = {
  extractCookie,
  buildCookieHeader,
  getCsrfSession,
};
