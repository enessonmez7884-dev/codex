const router = require('express').Router();
const { authenticate } = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const asyncHandler = require('../utils/asyncHandler');
const {
  createTicket,
  listMyTickets,
  getTicketById,
  addTicketMessage,
  closeTicket
} = require('../controllers/ticketController');
const { validateCreateTicket, validateTicketMessage } = require('../validations/ticketValidation');
const { validateObjectIdParam } = require('../middlewares/params');

router.use(authenticate);
router.get('/my', asyncHandler(listMyTickets));
router.get('/:id', validateObjectIdParam('id'), asyncHandler(getTicketById));
router.post('/', validate(validateCreateTicket), asyncHandler(createTicket));
router.post('/:id/messages', validateObjectIdParam('id'), validate(validateTicketMessage), asyncHandler(addTicketMessage));
router.patch('/:id/close', validateObjectIdParam('id'), asyncHandler(closeTicket));

module.exports = router;
