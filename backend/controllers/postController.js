const mongoose = require('mongoose');
const Post = require('../models/Post');
const User = require('../models/User');
const { findUser } = require('./userController');
const httpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');
const storeImage = require('../utils/storeImage');

const assertId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw httpError(404, 'Post not found');
};

/** API shape of a post. User ids and emails stay on the server. */
const serialize = (post, avatars, followed) => ({
  id: post._id.toString(),
  author: {
    username: post.author.username,
    avatarUrl: avatars.get(String(post.author.user)) || '',
    isFollowing: followed.has(String(post.author.user)),
  },
  text: post.text,
  imageUrl: post.imageUrl,
  likes: post.likes.map((l) => l.username),
  shares: post.shares || 0,
  comments: post.comments.map((c) => ({
    id: c._id.toString(),
    username: c.username,
    avatarUrl: avatars.get(String(c.user)) || '',
    text: c.text,
    createdAt: c.createdAt,
  })),
  createdAt: post.createdAt,
});

/**
 * Profile photos are read from users when a response is built (one query for the
 * whole page), so a new photo shows on old posts and comments straight away.
 */
const present = async (posts, viewer) => {
  const ids = new Set();
  const authors = new Set();
  for (const post of posts) {
    authors.add(String(post.author.user));
    for (const c of post.comments) ids.add(String(c.user));
  }
  authors.forEach((id) => ids.add(id));
  const users = await User.find({ _id: { $in: [...ids] }, avatarUrl: { $nin: ['', null] } }).select('avatarUrl').lean();
  const avatars = new Map(users.map((u) => [String(u._id), u.avatarUrl]));
  const followedSet = new Set((viewer?.following || []).map(String));
  return posts.map((post) => serialize(post, avatars, followedSet));
};
const presentOne = async (post, viewer) => (await present([post], viewer))[0];

/**
 * Cursor pagination: ?cursor=<last post id>&limit=10
 * Filters: ?author=<username> for one user's posts, ?scope=following for people you follow plus yourself.
 * Uses the _id index, so deep pages cost the same as the first one and
 * new posts never cause duplicates the way skip/offset would.
 */
exports.getFeed = asyncHandler(async (req, res) => {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 30);
  const { cursor } = req.query;
  if (cursor && !mongoose.isValidObjectId(cursor)) throw httpError(400, 'Invalid cursor');

  const filter = cursor ? { _id: { $lt: cursor } } : {};
  if (req.query.author) filter['author.user'] = (await findUser(req.query.author))._id;
  if (req.query.scope === 'following') {
    if (!req.user) throw httpError(401, 'Please log in');
    filter['author.user'] = { $in: [...req.user.following, req.user._id] };
  }

  const docs = await Post.find(filter)
    .select('-reports')
    .sort({ _id: -1 })
    .limit(limit + 1) // one extra tells us whether another page exists
    .lean();

  const page = docs.slice(0, limit);
  res.json({
    posts: await present(page, req.user),
    nextCursor: docs.length > limit ? page[page.length - 1]._id.toString() : null,
  });
});

exports.createPost = asyncHandler(async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text && !req.file) throw httpError(400, 'Add some text or an image');
  if (text.length > 2000) throw httpError(400, 'Post is limited to 2000 characters');

  const imageUrl = req.file ? await storeImage(req.file, req) : '';
  const post = await Post.create({
    author: { user: req.user._id, username: req.user.username },
    text,
    imageUrl,
  });
  res.status(201).json({ post: await presentOne(post, req.user) });
});

/**
 * Body { liked: boolean }. Setting the state (rather than toggling) keeps
 * double clicks and retries harmless, and each update is atomic.
 */
exports.setLike = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  if (typeof req.body?.liked !== 'boolean') throw httpError(400, '"liked" must be true or false');

  const { _id: user, username } = req.user;
  if (req.body.liked) {
    await Post.updateOne(
      { _id: req.params.id, 'likes.user': { $ne: user } },
      { $push: { likes: { user, username } } }
    );
  } else {
    await Post.updateOne({ _id: req.params.id }, { $pull: { likes: { user } } });
  }

  const post = await Post.findById(req.params.id).lean();
  if (!post) throw httpError(404, 'Post not found');
  res.json({ post: await presentOne(post, req.user) });
});

exports.addComment = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) throw httpError(400, 'Comment cannot be empty');
  if (text.length > 500) throw httpError(400, 'Comment is limited to 500 characters');

  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $push: { comments: { user: req.user._id, username: req.user.username, text } } },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!post) throw httpError(404, 'Post not found');
  res.status(201).json({ post: await presentOne(post, req.user) });
});

/** One post, for shared links. */
exports.getPost = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const post = await Post.findById(req.params.id).lean();
  if (!post) throw httpError(404, 'Post not found');
  res.json({ post: await presentOne(post, req.user) });
});

/** Body { reason }. Stored on the post for the app owner to review. */
exports.reportPost = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const reason = req.body?.reason;
  if (!Post.REASONS.includes(reason)) throw httpError(400, 'Choose a reason');

  const post = await Post.findById(req.params.id).select('author').lean();
  if (!post) throw httpError(404, 'Post not found');
  if (String(post.author.user) === String(req.user._id)) throw httpError(400, "You can't report your own post");

  // Change this person's report if there is one, otherwise add it. Both steps are atomic,
  // and the filter on the second stops two quick requests adding it twice.
  const changed = await Post.updateOne(
    { _id: post._id, 'reports.user': req.user._id },
    { $set: { 'reports.$.reason': reason } },
    { timestamps: false }
  );
  if (!changed.matchedCount) {
    await Post.updateOne(
      { _id: post._id, 'reports.user': { $ne: req.user._id } },
      { $push: { reports: { user: req.user._id, reason } } },
      { timestamps: false }
    );
  }
  res.status(204).end();
});

/** Counts a completed share. */
exports.sharePost = asyncHandler(async (req, res) => {
  assertId(req.params.id);
  const post = await Post.findByIdAndUpdate(
    req.params.id,
    { $inc: { shares: 1 } },
    { returnDocument: 'after', timestamps: false }
  )
    .select('shares')
    .lean();
  if (!post) throw httpError(404, 'Post not found');
  res.json({ shares: post.shares });
});
