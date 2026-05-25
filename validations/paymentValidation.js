function validateWebhookEvent(body = {}) {
  const errors = [];

  if (!body.type || typeof body.type !== 'string') {
    errors.push('event type is required');
  }

  if (!body.data || typeof body.data !== 'object') {
    errors.push('event data is required');
    return errors;
  }

  const { userId, productId, amount, paymentRef } = body.data;

  if (!userId || typeof userId !== 'string') {
    errors.push('data.userId is required');
  }

  if (!productId || typeof productId !== 'string') {
    errors.push('data.productId is required');
  }

  if (typeof amount !== 'number' || Number.isNaN(amount) || amount < 0) {
    errors.push('data.amount must be a non-negative number');
  }

  if (!paymentRef || typeof paymentRef !== 'string') {
    errors.push('data.paymentRef is required');
  }

  return errors;
}

module.exports = {
  validateWebhookEvent
};
