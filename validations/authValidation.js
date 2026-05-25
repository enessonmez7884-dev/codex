const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateRegister(body = {}) {
  const errors = [];
  if (!body.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
    errors.push('name must be at least 2 chars');
  }
  if (!body.email || typeof body.email !== 'string' || !emailRegex.test(body.email)) {
    errors.push('email must be valid');
  }
  if (!body.password || typeof body.password !== 'string' || body.password.length < 12) {
    errors.push('password must be at least 12 chars');
  }
  return errors;
}

function validateLogin(body = {}) {
  const errors = [];
  if (!body.email || typeof body.email !== 'string' || !emailRegex.test(body.email)) {
    errors.push('email must be valid');
  }
  if (!body.password || typeof body.password !== 'string' || body.password.length < 1) {
    errors.push('password is required');
  }
  return errors;
}

module.exports = {
  validateRegister,
  validateLogin
};
