process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-for-expenseflow-jest-suite-12345';

const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { buildCookieHeader, getCsrfSession } = require('./helpers/csrf');

function signSessionCookie(userId, csrfToken) {
  const token = jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    issuer: 'expenseflow-api',
    expiresIn: '1h',
  });
  return buildCookieHeader({ ef_token: token, csrf_token: csrfToken });
}

function matchesFilter(doc, filter) {
  if (filter._id && String(doc._id) !== String(filter._id)) return false;
  if (filter.userId && String(doc.userId) !== String(filter.userId)) return false;
  if (filter.type && doc.type !== filter.type) return false;
  if (filter.category && doc.category !== filter.category) return false;
  if (filter.title?.$regex) {
    const regex = new RegExp(filter.title.$regex, filter.title.$options || '');
    if (!regex.test(doc.title)) return false;
  }
  if (filter.date) {
    const time = new Date(doc.date).getTime();
    if (filter.date.$gte && time < new Date(filter.date.$gte).getTime()) return false;
    if (filter.date.$lte && time > new Date(filter.date.$lte).getTime()) return false;
  }
  return true;
}

describe('Transactions CRUD, Search, Filter & Ownership (mocked Mongoose boundary)', () => {
  const userA = { _id: new mongoose.Types.ObjectId(), name: 'Alice', email: 'alice@example.com' };
  const userB = { _id: new mongoose.Types.ObjectId(), name: 'Bob', email: 'bob@example.com' };
  let store;

  beforeEach(() => {
    store = [];

    jest.spyOn(User, 'findById').mockImplementation(async (id) => {
      if (String(id) === String(userA._id)) return userA;
      if (String(id) === String(userB._id)) return userB;
      return null;
    });

    jest.spyOn(Transaction, 'create').mockImplementation(async (data) => {
      const record = {
        _id: new mongoose.Types.ObjectId(),
        ...data,
        date: new Date(data.date),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      store.push(record);
      return record;
    });

    jest.spyOn(Transaction, 'find').mockImplementation((filter) => {
      let rows = store.filter((doc) => matchesFilter(doc, filter));
      const chain = {
        sort(sortSpec) {
          const dir = sortSpec.date === 1 ? 1 : -1;
          rows = [...rows].sort((a, b) => (a.date - b.date) * dir);
          return chain;
        },
        skip(n) {
          rows = rows.slice(n);
          return chain;
        },
        limit(n) {
          rows = rows.slice(0, n);
          return chain;
        },
        lean: async () => rows.map((r) => ({ ...r })),
      };
      return chain;
    });

    jest.spyOn(Transaction, 'countDocuments').mockImplementation(async (filter) => {
      return store.filter((doc) => matchesFilter(doc, filter)).length;
    });

    jest.spyOn(Transaction, 'findOne').mockImplementation((filter) => {
      const found = store.find((doc) => matchesFilter(doc, filter)) || null;
      return {
        lean: async () => (found ? { ...found } : null),
      };
    });

    jest.spyOn(Transaction, 'findOneAndUpdate').mockImplementation(async (filter, update) => {
      const idx = store.findIndex((doc) => matchesFilter(doc, filter));
      if (idx === -1) return null;
      store[idx] = {
        ...store[idx],
        ...update,
        date: new Date(update.date),
        updatedAt: new Date(),
      };
      return store[idx];
    });

    jest.spyOn(Transaction, 'findOneAndDelete').mockImplementation(async (filter) => {
      const idx = store.findIndex((doc) => matchesFilter(doc, filter));
      if (idx === -1) return null;
      const [removed] = store.splice(idx, 1);
      return removed;
    });
  });

  test('5 & 6. Adds income and expense transactions for the authenticated user', async () => {
    const { csrfToken } = await getCsrfSession(app);
    const cookie = signSessionCookie(userA._id, csrfToken);

    const incomeRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        title: 'Monthly Salary',
        amount: 4500.5,
        type: 'income',
        category: 'Salary',
        date: '2026-12-01',
        description: 'December payroll',
        paymentMethod: 'Bank Transfer',
      });

    expect(incomeRes.status).toBe(201);
    expect(incomeRes.body.transaction.amount).toBe(4500.5);
    expect(String(incomeRes.body.transaction.userId)).toBe(String(userA._id));

    const expenseRes = await request(app)
      .post('/api/transactions')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        title: 'Grocery Run',
        amount: 120.75,
        type: 'expense',
        category: 'Food',
        date: '2026-12-05',
        paymentMethod: 'Debit Card',
      });

    expect(expenseRes.status).toBe(201);
    expect(expenseRes.body.transaction.type).toBe('expense');
    expect(store).toHaveLength(2);
  });

  test('7 & 8. Edits and deletes owned transactions', async () => {
    const { csrfToken } = await getCsrfSession(app);
    const cookie = signSessionCookie(userA._id, csrfToken);

    const created = await request(app)
      .post('/api/transactions')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        title: 'Coffee',
        amount: 5.5,
        type: 'expense',
        category: 'Food',
        date: '2026-12-10',
        paymentMethod: 'Cash',
      });

    const id = created.body.transaction._id;

    const editRes = await request(app)
      .put(`/api/transactions/${id}`)
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        title: 'Coffee & Pastry',
        amount: 12.25,
        type: 'expense',
        category: 'Food',
        date: '2026-12-10',
        paymentMethod: 'UPI',
      });

    expect(editRes.status).toBe(200);
    expect(editRes.body.transaction.title).toBe('Coffee & Pastry');
    expect(editRes.body.transaction.amount).toBe(12.25);

    const delRes = await request(app)
      .delete(`/api/transactions/${id}`)
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);

    expect(delRes.status).toBe(200);
    expect(store).toHaveLength(0);
  });

  test('9 & 10. Searches (escaping regex chars), filters by type/category/date, sorts & paginates', async () => {
    const { csrfToken } = await getCsrfSession(app);
    const cookie = signSessionCookie(userA._id, csrfToken);

    store.push(
      {
        _id: new mongoose.Types.ObjectId(),
        userId: userA._id,
        title: 'Freelance Project (Alpha)',
        amount: 900,
        type: 'income',
        category: 'Freelance',
        date: new Date('2026-11-01'),
        paymentMethod: 'Bank Transfer',
      },
      {
        _id: new mongoose.Types.ObjectId(),
        userId: userA._id,
        title: 'City Bus Pass',
        amount: 60,
        type: 'expense',
        category: 'Travel',
        date: new Date('2026-11-15'),
        paymentMethod: 'UPI',
      },
      {
        _id: new mongoose.Types.ObjectId(),
        userId: userA._id,
        title: 'Bookstore Purchase',
        amount: 45,
        type: 'expense',
        category: 'Education',
        date: new Date('2026-12-01'),
        paymentMethod: 'Credit Card',
      }
    );

    const searchRes = await request(app)
      .get('/api/transactions?search=(Alpha)')
      .set('Cookie', cookie);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.transactions).toHaveLength(1);
    expect(searchRes.body.transactions[0].title).toBe('Freelance Project (Alpha)');

    const filterRes = await request(app)
      .get('/api/transactions?type=expense&category=Travel&startDate=2026-11-01&endDate=2026-11-30')
      .set('Cookie', cookie);
    expect(filterRes.status).toBe(200);
    expect(filterRes.body.transactions).toHaveLength(1);
    expect(filterRes.body.transactions[0].title).toBe('City Bus Pass');

    const paginatedRes = await request(app)
      .get('/api/transactions?sort=oldest&page=1&limit=2')
      .set('Cookie', cookie);
    expect(paginatedRes.status).toBe(200);
    expect(paginatedRes.body.transactions).toHaveLength(2);
    expect(paginatedRes.body.transactions[0].title).toBe('Freelance Project (Alpha)');
    expect(paginatedRes.body.pagination).toEqual({
      total: 3,
      page: 1,
      limit: 2,
      totalPages: 2,
      hasNextPage: true,
      hasPrevPage: false,
    });
  });

  test('12. Prevents User B from reading, updating, or deleting User A transaction', async () => {
    const { csrfToken } = await getCsrfSession(app);
    const cookieA = signSessionCookie(userA._id, csrfToken);
    const cookieB = signSessionCookie(userB._id, csrfToken);

    const created = await request(app)
      .post('/api/transactions')
      .set('Cookie', cookieA)
      .set('X-CSRF-Token', csrfToken)
      .send({
        title: 'Private Salary',
        amount: 5000,
        type: 'income',
        category: 'Salary',
        date: '2026-12-01',
        paymentMethod: 'Bank Transfer',
      });

    const id = created.body.transaction._id;

    const getRes = await request(app).get(`/api/transactions/${id}`).set('Cookie', cookieB);
    expect(getRes.status).toBe(404);

    const putRes = await request(app)
      .put(`/api/transactions/${id}`)
      .set('Cookie', cookieB)
      .set('X-CSRF-Token', csrfToken)
      .send({
        title: 'Tampered',
        amount: 1,
        type: 'expense',
        category: 'Other',
        date: '2026-12-01',
        paymentMethod: 'Cash',
      });
    expect(putRes.status).toBe(404);

    const delRes = await request(app)
      .delete(`/api/transactions/${id}`)
      .set('Cookie', cookieB)
      .set('X-CSRF-Token', csrfToken);
    expect(delRes.status).toBe(404);
    expect(store).toHaveLength(1);
  });

  test('14. Rejects invalid ObjectId, negative amount, bad category, and inverted date range', async () => {
    const { csrfToken } = await getCsrfSession(app);
    const cookie = signSessionCookie(userA._id, csrfToken);

    const badId = await request(app).get('/api/transactions/not-an-id').set('Cookie', cookie);
    expect(badId.status).toBe(400);

    const badAmount = await request(app)
      .post('/api/transactions')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        title: 'Invalid',
        amount: -50,
        type: 'expense',
        category: 'Food',
        date: '2026-12-01',
        paymentMethod: 'Cash',
      });
    expect(badAmount.status).toBe(400);

    const badCategory = await request(app)
      .post('/api/transactions')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        title: 'Invalid Category',
        amount: 20,
        type: 'expense',
        category: 'Crypto',
        date: '2026-12-01',
        paymentMethod: 'Cash',
      });
    expect(badCategory.status).toBe(400);

    const badDateRange = await request(app)
      .get('/api/transactions?startDate=2026-12-20&endDate=2026-12-01')
      .set('Cookie', cookie);
    expect(badDateRange.status).toBe(400);
  });
});
