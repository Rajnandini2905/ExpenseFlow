const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const asyncHandler = require('../utils/asyncHandler');

const MONTH_LABELS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

function roundCurrency(value) {
  return Math.round((Number(value) || 0) * 100) / 100;
}

function getMonthDateRange(monthStr) {
  const now = new Date();
  const [year, month] = monthStr
    ? monthStr.split('-').map(Number)
    : [now.getUTCFullYear(), now.getUTCMonth() + 1];

  const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0, 0));
  const end = new Date(Date.UTC(year, month, 1, 0, 0, 0, 0));
  const label = `${year}-${String(month).padStart(2, '0')}`;
  return { start, end, label };
}

function reduceTotals(rows = []) {
  let totalIncome = 0;
  let totalExpenses = 0;
  let totalTransactions = 0;

  for (const row of rows) {
    if (row._id === 'income') {
      totalIncome += row.total;
      totalTransactions += row.count;
    } else if (row._id === 'expense') {
      totalExpenses += row.total;
      totalTransactions += row.count;
    }
  }

  return {
    totalIncome: roundCurrency(totalIncome),
    totalExpenses: roundCurrency(totalExpenses),
    availableBalance: roundCurrency(totalIncome - totalExpenses),
    totalTransactions,
  };
}

const getSummary = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const { start, end, label } = getMonthDateRange(req.query.month);

  const [overallRows, monthRows, recentTransactions] = await Promise.all([
    Transaction.aggregate([
      { $match: { userId } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.aggregate([
      { $match: { userId, date: { $gte: start, $lt: end } } },
      { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    Transaction.find({ userId })
      .sort({ date: -1, createdAt: -1 })
      .limit(5)
      .lean(),
  ]);

  const overall = reduceTotals(overallRows);
  const selectedMonth = reduceTotals(monthRows);

  res.status(200).json({
    success: true,
    summary: overall,
    selectedMonth: {
      month: label,
      income: selectedMonth.totalIncome,
      expenses: selectedMonth.totalExpenses,
      savings: selectedMonth.availableBalance,
      transactions: selectedMonth.totalTransactions,
    },
    recentTransactions,
  });
});

const getMonthly = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const year = req.query.year ? Number(req.query.year) : new Date().getUTCFullYear();

  const yearStart = new Date(Date.UTC(year, 0, 1, 0, 0, 0, 0));
  const yearEnd = new Date(Date.UTC(year + 1, 0, 1, 0, 0, 0, 0));

  const rows = await Transaction.aggregate([
    { $match: { userId, date: { $gte: yearStart, $lt: yearEnd } } },
    {
      $group: {
        _id: {
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
  ]);

  const months = MONTH_LABELS.map((name, idx) => ({
    month: idx + 1,
    name,
    income: 0,
    expenses: 0,
    savings: 0,
    transactions: 0,
  }));

  for (const row of rows) {
    const target = months[row._id.month - 1];
    if (!target) continue;
    if (row._id.type === 'income') {
      target.income = roundCurrency(target.income + row.total);
    } else if (row._id.type === 'expense') {
      target.expenses = roundCurrency(target.expenses + row.total);
    }
    target.transactions += row.count;
  }

  let annualIncome = 0;
  let annualExpenses = 0;
  for (const item of months) {
    item.savings = roundCurrency(item.income - item.expenses);
    annualIncome += item.income;
    annualExpenses += item.expenses;
  }

  res.status(200).json({
    success: true,
    year,
    monthly: months,
    totals: {
      income: roundCurrency(annualIncome),
      expenses: roundCurrency(annualExpenses),
      savings: roundCurrency(annualIncome - annualExpenses),
    },
  });
});

const getCategories = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user._id);
  const { type, month, year } = req.query;

  const match = { userId, type };

  if (month) {
    const { start, end } = getMonthDateRange(month);
    match.date = { $gte: start, $lt: end };
  } else if (year) {
    const y = Number(year);
    match.date = {
      $gte: new Date(Date.UTC(y, 0, 1, 0, 0, 0, 0)),
      $lt: new Date(Date.UTC(y + 1, 0, 1, 0, 0, 0, 0)),
    };
  }

  const rows = await Transaction.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
  ]);

  const grandTotal = roundCurrency(rows.reduce((sum, row) => sum + row.total, 0));

  const categories = rows.map((row) => ({
    category: row._id,
    total: roundCurrency(row.total),
    count: row.count,
    percentage: grandTotal > 0 ? roundCurrency((row.total / grandTotal) * 100) : 0,
  }));

  res.status(200).json({
    success: true,
    type,
    total: grandTotal,
    highestCategory: categories[0] || null,
    categories,
  });
});

module.exports = {
  getSummary,
  getMonthly,
  getCategories,
};
