const Transaction = require('../models/Transaction');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const createTransaction = asyncHandler(async (req, res) => {
  const { title, amount, type, category, date, description, paymentMethod } = req.body;

  const transaction = await Transaction.create({
    userId: req.user._id,
    title,
    amount,
    type,
    category,
    date,
    description,
    paymentMethod,
  });

  res.status(201).json({
    success: true,
    message: 'Transaction created successfully.',
    transaction,
  });
});

const getTransactions = asyncHandler(async (req, res) => {
  const { search, type, category, startDate, endDate, sort, page, limit } = req.query;

  const filter = { userId: req.user._id };

  if (search) {
    filter.title = { $regex: escapeRegex(search), $options: 'i' };
  }

  if (type) {
    filter.type = type;
  }

  if (category) {
    filter.category = category;
  }

  if (startDate || endDate) {
    filter.date = {};
    if (startDate) {
      filter.date.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setUTCHours(23, 59, 59, 999);
      filter.date.$lte = end;
    }
  }

  const sortOrder = sort === 'oldest' ? { date: 1, createdAt: 1 } : { date: -1, createdAt: -1 };
  const skip = (page - 1) * limit;

  const [transactions, total] = await Promise.all([
    Transaction.find(filter).sort(sortOrder).skip(skip).limit(limit).lean(),
    Transaction.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  res.status(200).json({
    success: true,
    transactions,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
});

const getTransactionById = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOne({
    _id: req.params.id,
    userId: req.user._id,
  }).lean();

  if (!transaction) {
    throw new AppError('Transaction not found.', 404);
  }

  res.status(200).json({
    success: true,
    transaction,
  });
});

const updateTransaction = asyncHandler(async (req, res) => {
  const { title, amount, type, category, date, description, paymentMethod } = req.body;

  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, userId: req.user._id },
    { title, amount, type, category, date, description, paymentMethod },
    { new: true, runValidators: true }
  );

  if (!transaction) {
    throw new AppError('Transaction not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Transaction updated successfully.',
    transaction,
  });
});

const deleteTransaction = asyncHandler(async (req, res) => {
  const transaction = await Transaction.findOneAndDelete({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!transaction) {
    throw new AppError('Transaction not found.', 404);
  }

  res.status(200).json({
    success: true,
    message: 'Transaction deleted successfully.',
    id: transaction._id,
  });
});

module.exports = {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
};
