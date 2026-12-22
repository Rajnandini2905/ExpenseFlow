const express = require('express');
const { getProfile, updateProfile, changePassword } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const csrfProtection = require('../middleware/csrf');
const validate = require('../middleware/validate');
const { updateProfileSchema, changePasswordSchema } = require('../utils/validators');

const router = express.Router();

router.use(protect);

router.get('/profile', getProfile);
router.put('/profile', csrfProtection, validate(updateProfileSchema), updateProfile);
router.put('/password', csrfProtection, validate(changePasswordSchema), changePassword);

module.exports = router;
