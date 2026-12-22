process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-for-expenseflow-jest-suite-12345';

const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { getCsrfSession } = require('./helpers/csrf');

describe('Database & malformed request error handling', () => {
  test('13. Returns 503 when MongoDB is unreachable/disconnected', async () => {
    jest.spyOn(User, 'findOne').mockImplementation(() => ({
      lean: async () => {
        const err = new Error('Server selection timed out');
        err.name = 'MongoServerSelectionError';
        throw err;
      },
    }));

    const { csrfToken, cookieHeader } = await getCsrfSession(app);

    const res = await request(app)
      .post('/api/auth/register')
      .set('Cookie', cookieHeader)
      .set('X-CSRF-Token', csrfToken)
      .send({
        name: 'Offline Test',
        email: 'offline@example.com',
        password: 'Password123',
      });

    expect(res.status).toBe(503);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Database service/i);
  });

  test('14. Returns 400 for malformed JSON body and 404 for unknown route', async () => {
    const badJson = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken"');
    expect(badJson.status).toBe(400);
    expect(badJson.body.success).toBe(false);

    const notFound = await request(app).get('/api/does-not-exist');
    expect(notFound.status).toBe(404);
    expect(notFound.body.success).toBe(false);
  });
});
