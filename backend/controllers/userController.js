const Post = require('../models/Post');
const User = require('../models/User');
const httpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

/** Finds a user by username, ignoring case. */
const findUser = async (username) => {
  const user = typeof username === 'string' && (await User.findOne({ usernameKey: username.toLowerCase() }));
  if (!user) throw httpError(404, 'User not found');
  return user;
};
exports.findUser = findUser;

/** Public profile with counts; ids and emails stay on the server. */
const profile = async (user, viewer) => {
  const [posts, followers, isFollowing] = await Promise.all([
    Post.countDocuments({ 'author.user': user._id }),
    User.countDocuments({ following: user._id }),
    viewer ? User.exists({ _id: viewer._id, following: user._id }) : null,
  ]);
  return {
    username: user.username,
    avatarUrl: user.avatarUrl || '',
    posts,
    followers,
    following: user.following.length,
    isFollowing: Boolean(isFollowing),
    isMe: Boolean(viewer && viewer._id.equals(user._id)),
  };
};

exports.getProfile = asyncHandler(async (req, res) => {
  res.json({ user: await profile(await findUser(req.params.username), req.user) });
});

/**
 * Body { following: boolean }. Like likes, this sets the state rather than toggling it,
 * so double taps and retries are harmless.
 */
exports.setFollow = asyncHandler(async (req, res) => {
  if (typeof req.body?.following !== 'boolean') throw httpError(400, '"following" must be true or false');
  const target = await findUser(req.params.username);
  if (target._id.equals(req.user._id)) throw httpError(400, "You can't follow yourself");

  // $addToSet and $pull are atomic and safe to repeat.
  await User.updateOne(
    { _id: req.user._id },
    req.body.following ? { $addToSet: { following: target._id } } : { $pull: { following: target._id } },
    { timestamps: false }
  );
  res.json({ user: await profile(target, req.user) });
});
