const crypto = require('crypto');
const BotSubscription = require('../models/BotSubscription');
const Purchase = require('../models/Purchase');
const ApiError = require('../utils/apiError');
const { validateWebhookEvent } = require('../validations/paymentValidation');

function verifyWebhookSignature(rawBody, signature) {
  const secret = process.env.PAYMENT_WEBHOOK_SECRET;
  if (!secret || !rawBody || !signature) return false;

  const computed = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');
  const a = Buffer.from(computed, 'utf8');
  const b = Buffer.from(String(signature), 'utf8');

  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function paymentWebhook(req, res) {
  const signature = req.headers['x-payment-signature'];
  if (!verifyWebhookSignature(req.rawBody, signature)) {
    throw new ApiError(401, 'Invalid webhook signature');
  }

  const event = req.body;
  const errors = validateWebhookEvent(event);
  if (errors.length) {
    throw new ApiError(422, 'Invalid webhook payload', errors);
  }

  if (event.type !== 'payment.succeeded') return res.status(200).json({ ok: true });

  await Purchase.updateOne(
    { paymentRef: event.data.paymentRef },
    {
      $setOnInsert: {
        userId: event.data.userId,
        productId: event.data.productId,
        amount: event.data.amount,
        paymentProvider: process.env.PAYMENT_PROVIDER,
        paymentRef: event.data.paymentRef
      }
    },
    { upsert: true }
  );

  const oauthState = Buffer.from(`${event.data.userId}:${event.data.productId}`).toString('base64url');
  const inviteUrl = `https://discord.com/api/oauth2/authorize?client_id=${process.env.DISCORD_CLIENT_ID}&permissions=${process.env.DISCORD_BOT_PERMISSIONS || 8}&scope=bot%20applications.commands&redirect_uri=${encodeURIComponent(process.env.DISCORD_REDIRECT_URI)}&response_type=code&state=${oauthState}`;

  return res.status(200).json({ ok: true, inviteUrl });
}

async function discordCallback(req, res) {
  const { guild_id: guildId, state } = req.query;
  if (!guildId || !state) throw new ApiError(400, 'Missing guild_id or state');

  const decoded = Buffer.from(state, 'base64url').toString('utf8');
  const [userId] = decoded.split(':');
  if (!userId) throw new ApiError(400, 'Invalid state');

  const startDate = new Date();
  const endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000);

  await BotSubscription.findOneAndUpdate(
    { guildId },
    { userId, guildId, startDate, endDate, status: 'active' },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  return res.status(200).json({ ok: true, message: 'Bot subscription activated.' });
}

module.exports = {
  paymentWebhook,
  discordCallback
};
