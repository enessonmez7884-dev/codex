const allowedCategories = new Set(['minecraft_plugin', 'discord_bot']);

function validateCreateProduct(body = {}) {
  const errors = [];

  if (!body.title || typeof body.title !== 'string' || body.title.trim().length < 3) {
    errors.push('title must be at least 3 chars');
  }

  if (!body.description || typeof body.description !== 'string' || body.description.trim().length < 20) {
    errors.push('description must be at least 20 chars');
  }

  if (typeof body.price !== 'number' || Number.isNaN(body.price) || body.price < 0) {
    errors.push('price must be a non-negative number');
  }

  if (!body.category || typeof body.category !== 'string' || !allowedCategories.has(body.category)) {
    errors.push('category must be minecraft_plugin or discord_bot');
  }

  if (!body.fileUrl || typeof body.fileUrl !== 'string' || !body.fileUrl.trim()) {
    errors.push('fileUrl is required');
  }

  if (!body.imageUrl || typeof body.imageUrl !== 'string' || !body.imageUrl.trim()) {
    errors.push('imageUrl is required');
  }

  return errors;
}

function validateUpdateProduct(body = {}) {
  const errors = [];
  if (body.title !== undefined && (typeof body.title !== 'string' || body.title.trim().length < 3)) {
    errors.push('title must be at least 3 chars');
  }
  if (body.description !== undefined && (typeof body.description !== 'string' || body.description.trim().length < 20)) {
    errors.push('description must be at least 20 chars');
  }
  if (body.price !== undefined && (typeof body.price !== 'number' || Number.isNaN(body.price) || body.price < 0)) {
    errors.push('price must be a non-negative number');
  }
  if (body.category !== undefined && (typeof body.category !== 'string' || !allowedCategories.has(body.category))) {
    errors.push('category must be minecraft_plugin or discord_bot');
  }
  if (Object.keys(body).length === 0) {
    errors.push('at least one field is required');
  }
  return errors;
}

module.exports = {
  validateCreateProduct,
  validateUpdateProduct
};
