function validateManualPurchase(body = {}) {
  const errors = [];
  if (!body.productId || typeof body.productId !== 'string' || body.productId.trim().length < 8) {
    errors.push('productId is required');
  }
  return errors;
}

module.exports = {
  validateManualPurchase
};
