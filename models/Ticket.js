const mongoose = require('mongoose');

const ticketMessageSchema = new mongoose.Schema(
  {
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, maxlength: 4000 },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: false }
);

const ticketSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, maxlength: 180 },
    status: { type: String, enum: ['open', 'closed'], default: 'open', index: true },
    messages: { type: [ticketMessageSchema], default: [] }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ticket', ticketSchema);
