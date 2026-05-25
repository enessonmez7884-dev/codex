const bcrypt = require('bcrypt');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const { signToken, setAuthCookie } = require('../middlewares/auth');

async function register(req, res) {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase().trim() }).lean();
  if (existing) {
    throw new ApiError(409, 'Email already registered');
  }

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    password,
    role: 'user'
  });

  const token = signToken(user);
  setAuthCookie(res, token);

  return res.status(201).json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  });
}

async function login(req, res) {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  return res.status(200).json({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt
  });
}

function logout(req, res) {
  res.clearCookie('nexora_token', {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    domain: process.env.COOKIE_DOMAIN || undefined,
    path: '/'
  });
  return res.status(200).json({ message: 'Logged out' });
}

async function me(req, res) {
  const user = await User.findById(req.user.id).select('name email role createdAt');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return res.status(200).json(user);
}

module.exports = {
  register,
  login,
  logout,
  me
};
