const router = require('express').Router();
const { authenticate } = require('../middlewares/auth');
const asyncHandler = require('../utils/asyncHandler');
const { getDashboardSummary } = require('../controllers/dashboardController');

router.get('/summary', authenticate, asyncHandler(getDashboardSummary));

module.exports = router;
