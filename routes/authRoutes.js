const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const validate = require('../middlewares/validate');
const { validateRegister, validateLogin } = require('../validations/authValidation');
const { authenticate } = require('../middlewares/auth');
const { register, login, logout, me } = require('../controllers/authController');

router.post('/register', validate(validateRegister), asyncHandler(register));
router.post('/login', validate(validateLogin), asyncHandler(login));
router.post('/logout', authenticate, asyncHandler(logout));
router.get('/me', authenticate, asyncHandler(me));

module.exports = router;
