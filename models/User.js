const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 255,
      index: true
    },
    password: { type: String, required: true, minlength: 12, select: false },
    role: { type: String, enum: ['admin', 'seller', 'user'], default: 'user', index: true }
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

userSchema.pre('save', async function preSave(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  return next();
});

module.exports = mongoose.model('User', userSchema);
