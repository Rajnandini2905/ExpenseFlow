process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-key-for-expenseflow-jest-suite-12345';

const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const app = require('../app');
const User = require('../models/User');
const Transaction = require('../models/Transaction');
const { buildCookieHeader } = require('./helpers/csrf');

function authCookie(userId) {
  const token = jwt.sign({ sub: String(userId) }, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    issuer: 'expenseflow-api',
    expiresIn: '1h',
  });
  return buildCookieHeader({ ef_token: token });
}

describe('Dashboard & Analytics calculations (mocked Mongoose boundary)', () => {
  const user = { _id: new mongoose.Types.ObjectId(), name: 'Alex', email: 'alex@example.com' };

  beforeEach(() => {
    jest.spyOn(User, 'findById').mockResolvedValue(user);
  });

  test('11. Computes summary totals, balance = income - expenses, and selected month figures', async () => {
    jest
      .spyOn(Transaction, 'aggregate')
      .mockResolvedValueOnce([
        { _id: 'income', total: 5000, count: 2 },
        { _id: 'expense', total: 1750.25, count: 4 },
      ])
      .mockResolvedValueOnce([
        { _id: 'income', total: 3000, count: 1 },
        { _id: 'expense', total: 800, count: 2 },
      ]);

    jest.spyOn(Transaction, 'find').mockReturnValue({
      sort: () => ({
        limit: () => ({
          lean: async () => [{ _id: 'tx1', title: 'Rent', amount: 800, type: 'expense' }],
        }),
      }),
    });

    const res = await request(app)
      .get('/api/dashboard/summary?month=2026-12')
      .set('Cookie', authCookie(user._id));

    expect(res.status).toBe(200);
    expect(res.body.summary).toEqual({
      totalIncome: 5000,
      totalExpenses: 1750.25,
      availableBalance: 3249.75,
      totalTransactions: 6,
    });
    expect(res.body.selectedMonth).toEqual({
      month: '2026-12',
      income: 3000,
      expenses: 800,
      savings: 2200,
      transactions: 3,
    });
    expect(res.body.recentTransactions).toHaveLength(1);
  });

  test('Returns 12-month series with zeros for inactive months and annual totals', async () => {
    jest.spyOn(Transaction, 'aggregate').mockResolvedValueOnce([
      { _id: { month: 1, type: 'income' }, total: 4000, count: 1 },
      { _id: { month: 1, type: 'expense' }, total: 1500, count: 3 },
      { _id: { month: 6, type: 'expense' }, total: 500, count: 1 },
    ]);

    const res = await request(app)
      .get('/api/dashboard/monthly?year=2026')
      .set('Cookie', authCookie(user._id));

    expect(res.status).toBe(200);
    expect(res.body.monthly).toHaveLength(12);
    expect(res.body.monthly[0]).toEqual({
      month: 1,
      name: 'Jan',
      income: 4000,
      expenses: 1500,
      savings: 2500,
      transactions: 4,
    });
    expect(res.body.monthly[1].income).toBe(0);
    expect(res.body.totals).toEqual({
      income: 4000,
      expenses: 2000,
      savings: 2000,
    });
  });

  test('Computes category percentages and identifies highest spending category', async () => {
    jest.spyOn(Transaction, 'aggregate').mockResolvedValueOnce([
      { _id: 'Bills', total: 600, count: 2 },
      { _id: 'Food', total: 400, count: 5 },
    ]);

    const res = await request(app)
      .get('/api/dashboard/categories?type=expense&year=2026')
      .set('Cookie', authCookie(user._id));

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1000);
    expect(res.body.highestCategory).toEqual({
      category: 'Bills',
      total: 600,
      count: 2,
      percentage: 60,
    });
    expect(res.body.categories[1].percentage).toBe(40);
  });

  test('Rejects invalid month/year query format with 400', async () => {
    const badMonth = await request(app)
      .get('/api/dashboard/summary?month=12-2026')
      .set('Cookie', authCookie(user._id));
    expect(badMonth.status).toBe(400);

    const badYear = await request(app)
      .get('/api/dashboard/monthly?year=26')
      .set('Cookie', authCookie(user._id));
    expect(badYear.status).toBe(400);
  });
});
