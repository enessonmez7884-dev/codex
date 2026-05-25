const mongoose = require('mongoose');

const purchaseSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, default: 'TRY' },
    paymentProvider: { type: String, required: true },
    paymentRef: { type: String, required: true, unique: true }
  },
  { timestamps: true }
);

purchaseSchema.index({ userId: 1, productId: 1 });

module.exports = mongoose.model('Purchase', purchaseSchema);
