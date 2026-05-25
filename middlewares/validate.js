const ApiError = require('../utils/apiError');

function validate(validator) {
  return (req, _res, next) => {
    const errors = validator(req.body);
    if (errors.length) {
      return next(new ApiError(422, 'Validation error', errors));
    }
    return next();
  };
}

module.exports = validate;
