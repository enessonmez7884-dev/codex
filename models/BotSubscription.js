const mongoose = require('mongoose');

const botSubscriptionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    guildId: { type: String, required: true, unique: true, index: true },
    startDate: { type: Date, default: Date.now },
    endDate: {
      type: Date,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
    },
    status: { type: String, enum: ['active', 'expired', 'suspended'], default: 'active', index: true }
  },
  { timestamps: true }
);

botSubscriptionSchema.methods.isExpired = function isExpired() {
  return this.status === 'expired' || this.endDate.getTime() < Date.now();
};

module.exports = mongoose.model('BotSubscription', botSubscriptionSchema);
