process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-for-expenseflow-jest-suite-12345';

const request = require('supertest');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const app = require('../app');
const User = require('../models/User');
const { extractCookie, buildCookieHeader, getCsrfSession } = require('./helpers/csrf');

function makeUserDoc({ _id, name, email, password }) {
  const doc = {
    _id: _id || new mongoose.Types.ObjectId(),
    name,
    email,
    password,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    async save() {
      this.updatedAt = new Date();
      return this;
    },
  };
  return doc;
}

describe('Auth & Profile API (mocked Mongoose boundary)', () => {
  let users;

  beforeEach(() => {
    users = [];

    jest.spyOn(User, 'findOne').mockImplementation((query) => {
      const found = users.find((u) => u.email === query.email) || null;
      return {
        lean: async () => (found ? { ...found } : null),
        select: async (fields) => {
          if (!found) return null;
          if (fields === '+password') return found;
          const { password: _pw, ...safe } = found;
          return safe;
        },
      };
    });

    jest.spyOn(User, 'create').mockImplementation(async (data) => {
      if (users.some((u) => u.email === data.email)) {
        const dup = new Error('Duplicate key');
        dup.code = 11000;
        dup.keyValue = { email: data.email };
        throw dup;
      }
      const created = makeUserDoc(data);
      users.push(created);
      return created;
    });

    jest.spyOn(User, 'findById').mockImplementation((id) => {
      const found = users.find((u) => String(u._id) === String(id)) || null;
      const result = found
        ? (() => {
            const { password: _pw, ...safe } = found;
            return { ...safe };
          })()
        : null;
      const queryObj = Promise.resolve(result);
      queryObj.select = async (fields) => {
        if (!found) return null;
        return fields === '+password' ? found : result;
      };
      return queryObj;
    });

    jest.spyOn(User, 'findByIdAndUpdate').mockImplementation(async (id, update) => {
      const idx = users.findIndex((u) => String(u._id) === String(id));
      if (idx === -1) return null;
      users[idx].name = update.name;
      users[idx].updatedAt = new Date();
      const { password: _pw, ...safe } = users[idx];
      return safe;
    });
  });

  test('1. Registers a new user, hashes password with bcrypt, sets HttpOnly cookie, hides password', async () => {
    const { csrfToken, cookieHeader } = await getCsrfSession(app);

    const res = await request(app)
      .post('/api/auth/register')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Alex Morgan',
        email: 'Alex@Example.com',
        password: 'Password123',
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.user.email).toBe('alex@example.com');
    expect(res.body.user.password).toBeUndefined();
    expect(res.headers['cache-control']).toBe('no-store');

    const authCookie = res.headers['set-cookie'].find((c) => c.startsWith('ef_token='));
    expect(authCookie).toBeDefined();
    expect(authCookie).toMatch(/HttpOnly/i);

    const stored = users[0];
    expect(stored.password).not.toBe('Password123');
    expect(await bcrypt.compare('Password123', stored.password)).toBe(true);
  });

  test('2. Rejects duplicate email registration with 409 Conflict', async () => {
    const { csrfToken, cookieHeader } = await getCsrfSession(app);

    await request(app)
      .post('/api/auth/register')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken)
      .send({ name: 'First User', email: 'dup@example.com', password: 'Password123' });

    const res = await request(app)
      .post('/api/auth/register')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken)
      .send({ name: 'Second User', email: 'dup@example.com', password: 'Password123' });

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('3. Logs in with valid credentials and allows /api/auth/me', async () => {
    const hashed = await bcrypt.hash('Password123', 4);
    users.push(makeUserDoc({ name: 'Sam Lee', email: 'sam@example.com', password: hashed }));

    const { csrfToken, cookieHeader } = await getCsrfSession(app);
    const loginRes = await request(app)
      .post('/api/auth/login')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken)
      .send({ email: 'sam@example.com', password: 'Password123' });

    expect(loginRes.status).toBe(200);
    expect(loginRes.body.user.email).toBe('sam@example.com');
    expect(loginRes.body.user.password).toBeUndefined();

    const efToken = extractCookie(loginRes.headers['set-cookie'], 'ef_token');
    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', buildCookieHeader({ ef_token: efToken }));

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.name).toBe('Sam Lee');
  });

  test('4. Rejects invalid login credentials with 401', async () => {
    const hashed = await bcrypt.hash('CorrectPass1', 4);
    users.push(makeUserDoc({ name: 'Pat', email: 'pat@example.com', password: hashed }));

    const { csrfToken, cookieHeader } = await getCsrfSession(app);

    const wrongPw = await request(app)
      .post('/api/auth/login')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken)
      .send({ email: 'pat@example.com', password: 'WrongPassword1' });
    expect(wrongPw.status).toBe(401);

    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken)
      .send({ email: 'nobody@example.com', password: 'WrongPassword1' });
    expect(unknownEmail.status).toBe(401);
  });

  test('12. Enforces CSRF check on state-changing routes and clears cookies on logout', async () => {
    const noCsrf = await request(app).post('/api/auth/login').send({
      email: 'test@example.com',
      password: 'Password123',
    });
    expect(noCsrf.status).toBe(403);

    const noAuth = await request(app).get('/api/auth/me');
    expect(noAuth.status).toBe(401);

    const { csrfToken, cookieHeader } = await getCsrfSession(app);
    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.headers['set-cookie'].some((c) => c.startsWith('ef_token=;'))).toBe(true);
  });

  test('Profile update and password change validate inputs and update user securely', async () => {
    const hashed = await bcrypt.hash('OldPass123', 4);
    const user = makeUserDoc({ name: 'Initial Name', email: 'prof@example.com', password: hashed });
    users.push(user);

    const { csrfToken, cookieHeader } = await getCsrfSession(app);
    const loginRes = await request(app)
      .post('/api/auth/login')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken)
      .send({ email: 'prof@example.com', password: 'OldPass123' });

    const efToken = extractCookie(loginRes.headers['set-cookie'], 'ef_token');
    const newCsrf = extractCookie(loginRes.headers['set-cookie'], 'csrf_token');
    const authCookie = buildCookieHeader({ ef_token: efToken, csrf_token: newCsrf });

    const updateRes = await request(app)
      .put('/api/users/profile')
      .set('Cookie', authCookie)
      .set('X-CSRF-Token', newCsrf)
      .send({ name: 'Updated Name' });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.user.name).toBe('Updated Name');

    const badPwRes = await request(app)
      .put('/api/users/password')
      .set('Cookie', authCookie)
      .set('X-CSRF-Token', newCsrf)
      .send({ currentPassword: 'WrongCurrent1', newPassword: 'NewPassword123' });
    expect(badPwRes.status).toBe(401);

    const okPwRes = await request(app)
      .put('/api/users/password')
      .set('Cookie', authCookie)
      .set('X-CSRF-Token', newCsrf)
      .send({ currentPassword: 'OldPass123', newPassword: 'NewPassword123' });
    expect(okPwRes.status).toBe(200);
    expect(await bcrypt.compare('NewPassword123', users[0].password)).toBe(true);
  });

  test('14. Rejects weak password and mass-assignment extra fields with 400', async () => {
    const { csrfToken, cookieHeader } = await getCsrfSession(app);

    const weakPw = await request(app)
      .post('/api/auth/register')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken)
      .send({ name: 'Weak User', email: 'weak@example.com', password: 'short' });
    expect(weakPw.status).toBe(400);

    const extraField = await request(app)
      .post('/api/auth/register')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Inject User',
        email: 'inject@example.com',
        password: 'Password123',
        role: 'admin',
      });
    expect(extraField.status).toBe(400);
  });
});
