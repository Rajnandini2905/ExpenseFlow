const express = require('express');
const { getSummary, getMonthly, getCategories } = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  dashboardSummaryQuerySchema,
  dashboardMonthlyQuerySchema,
  dashboardCategoriesQuerySchema,
} = require('../utils/validators');

const router = express.Router();

router.use(protect);

router.get('/summary', validate(dashboardSummaryQuerySchema, 'query'), getSummary);
router.get('/monthly', validate(dashboardMonthlyQuerySchema, 'query'), getMonthly);
router.get('/categories', validate(dashboardCategoriesQuerySchema, 'query'), getCategories);

module.exports = router;
