const router = require('express').Router();
const { paymentWebhook, discordCallback } = require('../controllers/paymentController');
const asyncHandler = require('../utils/asyncHandler');

router.post('/webhook', asyncHandler(paymentWebhook));
router.get('/discord/callback', asyncHandler(discordCallback));

module.exports = router;
