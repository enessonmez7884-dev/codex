const mongoose = require('mongoose');
const ApiError = require('../utils/apiError');

function validateObjectIdParam(paramName) {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!mongoose.isValidObjectId(value)) {
      return next(new ApiError(400, `Invalid ${paramName}`));
    }
    return next();
  };
}

module.exports = {
  validateObjectIdParam
};
