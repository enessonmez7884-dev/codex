const Ticket = require('../models/Ticket');
const ApiError = require('../utils/apiError');

async function createTicket(req, res) {
  const { title, message } = req.body;

  const ticket = await Ticket.create({
    userId: req.user.id,
    title: title.trim(),
    status: 'open',
    messages: [
      {
        senderId: req.user.id,
        message: message.trim()
      }
    ]
  });

  return res.status(201).json(ticket);
}

async function listMyTickets(req, res) {
  const query = req.user.role === 'admin' ? {} : { userId: req.user.id };
  const page = Math.max(1, Number.parseInt(req.query.page || '1', 10) || 1);
  const limitRaw = Number.parseInt(req.query.limit || '20', 10) || 20;
  const limit = Math.min(100, Math.max(1, limitRaw));
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Ticket.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Ticket.countDocuments(query)
  ]);

  return res.status(200).json({
    items,
    page,
    limit,
    total,
    totalPages: Math.max(1, Math.ceil(total / limit))
  });
}

async function getTicketById(req, res) {
  const ticket = await Ticket.findById(req.params.id).lean();
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  const isOwner = ticket.userId.toString() === req.user.id;
  if (!isOwner && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not allowed to view this ticket');
  }

  return res.status(200).json(ticket);
}

async function addTicketMessage(req, res) {
  const { id } = req.params;
  const { message } = req.body;

  const ticket = await Ticket.findById(id);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  if (ticket.userId.toString() !== req.user.id && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not allowed to reply to this ticket');
  }

  if (ticket.status === 'closed') {
    throw new ApiError(409, 'Ticket is already closed');
  }

  ticket.messages.push({ senderId: req.user.id, message: message.trim() });
  await ticket.save();

  return res.status(200).json(ticket);
}

async function closeTicket(req, res) {
  const { id } = req.params;
  const ticket = await Ticket.findById(id);
  if (!ticket) throw new ApiError(404, 'Ticket not found');

  if (ticket.userId.toString() !== req.user.id && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not allowed to close this ticket');
  }

  ticket.status = 'closed';
  await ticket.save();

  return res.status(200).json(ticket);
}

module.exports = {
  createTicket,
  listMyTickets,
  getTicketById,
  addTicketMessage,
  closeTicket
};
