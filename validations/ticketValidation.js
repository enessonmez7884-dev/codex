function validateCreateTicket(body = {}) {
  const errors = [];

  if (!body.title || typeof body.title !== 'string' || body.title.trim().length < 4) {
    errors.push('title must be at least 4 chars');
  }

  if (!body.message || typeof body.message !== 'string' || body.message.trim().length < 3) {
    errors.push('message must be at least 3 chars');
  }

  return errors;
}

function validateTicketMessage(body = {}) {
  const errors = [];

  if (!body.message || typeof body.message !== 'string' || body.message.trim().length < 3) {
    errors.push('message must be at least 3 chars');
  }

  return errors;
}

module.exports = {
  validateCreateTicket,
  validateTicketMessage
};
