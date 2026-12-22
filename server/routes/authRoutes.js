const express = require('express');
const { getCsrfToken, register, login, logout, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const csrfProtection = require('../middleware/csrf');
const validate = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');
const { registerSchema, loginSchema } = require('../utils/validators');

const router = express.Router();

// Issues CSRF cookie so the client can attach X-CSRF-Token on state-changing requests
router.get('/csrf', getCsrfToken);

router.post('/register', authLimiter, csrfProtection, validate(registerSchema), register);
router.post('/login', authLimiter, csrfProtection, validate(loginSchema), login);
router.post('/logout', csrfProtection, logout);
router.get('/me', protect, getMe);

module.exports = router;
