const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const httpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const storeImage = require('../utils/storeImage');
const { demoUser, isDemoName } = require('../seed/demo');

const { removeImage } = storeImage;
// Cloudinary crops to a square around the face; small enough for any avatar size.
const AVATAR = { folder: 'social-avatars', transformation: [{ width: 256, height: 256, crop: 'fill', gravity: 'face' }] };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[a-zA-Z0-9_]{3,20}$/;

// String() guards against objects such as {"$ne": null} being passed into queries.
const str = (value) => (typeof value === 'string' ? value.trim() : '');

const session = (user) => ({
  token: jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' }),
  user: user.toPublic(),
});

exports.signup = asyncHandler(async (req, res) => {
  const username = str(req.body?.username);
  const email = str(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!USERNAME_RE.test(username)) throw httpError(400, 'Username: 3-20 letters, numbers or underscores');
  if (!EMAIL_RE.test(email)) throw httpError(400, 'Enter a valid email address');
  if (password.length < 6 || Buffer.byteLength(password) > 72)
    throw httpError(400, 'Password must be 6-72 characters');

  const usernameKey = username.toLowerCase();
  if (isDemoName(usernameKey) || await User.exists({ $or: [{ email }, { usernameKey }] }))
    throw httpError(409, 'That email or username is already taken');

  const user = await User.create({
    username,
    usernameKey,
    email,
    passwordHash: await bcrypt.hash(password, 10),
  });
  res.status(201).json(session(user));
});

exports.login = asyncHandler(async (req, res) => {
  const email = str(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  const user = email && (await User.findOne({ email }).select('+passwordHash'));
  if (!user || !(await bcrypt.compare(password, user.passwordHash)))
    throw httpError(401, 'Incorrect email or password');

  res.json(session(user));
});

exports.me = (req, res) => res.json({ user: req.user.toPublic() });

/** Sets the avatar and returns the previous user, so the old image can be deleted even if two requests race. */
const replaceAvatar = async (req, avatarUrl) => {
  // Everyone shares the demo account, so one visitor cannot change what the next one sees.
  if (req.user.isDemo) throw httpError(403, 'Profile photos are turned off in the demo');
  const before = await User.findByIdAndUpdate(req.user._id, { avatarUrl }, { returnDocument: 'before' });
  if (!before) throw httpError(401, 'Account not found');
  if (before.avatarUrl && before.avatarUrl !== avatarUrl) removeImage(before.avatarUrl);
  return { ...before.toPublic(), avatarUrl };
};

exports.setAvatar = asyncHandler(async (req, res) => {
  if (req.user.isDemo) throw httpError(403, 'Profile photos are turned off in the demo');
  if (!req.file) throw httpError(400, 'Choose an image to upload');
  const url = await storeImage(req.file, req, AVATAR);
  res.json({ user: await replaceAvatar(req, url) });
});

exports.removeAvatar = asyncHandler(async (req, res) => {
  res.json({ user: await replaceAvatar(req, '') });
});

/** Logs in to the shared demo account, which comes with sample posts. */
exports.demo = asyncHandler(async (req, res) => {
  res.json(session(await demoUser(req)));
});
