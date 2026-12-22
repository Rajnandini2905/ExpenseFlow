const express = require('express');
const {
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
} = require('../controllers/transactionController');
const { protect } = require('../middleware/auth');
const csrfProtection = require('../middleware/csrf');
const validate = require('../middleware/validate');
const {
  transactionBodySchema,
  transactionQuerySchema,
  objectIdParamSchema,
} = require('../utils/validators');

const router = express.Router();

router.use(protect);

router.post('/', csrfProtection, validate(transactionBodySchema), createTransaction);
router.get('/', validate(transactionQuerySchema, 'query'), getTransactions);
router.get('/:id', validate(objectIdParamSchema, 'params'), getTransactionById);
router.put(
  '/:id',
  csrfProtection,
  validate(objectIdParamSchema, 'params'),
  validate(transactionBodySchema),
  updateTransaction
);
router.delete('/:id', csrfProtection, validate(objectIdParamSchema, 'params'), deleteTransaction);

module.exports = router;
