const mongoose = require('mongoose');

/*
 * Collection 2 of 2: posts.
 * Likes and comments are embedded so only two collections are needed.
 * Usernames are stored alongside ids, so the feed needs no joins.
 */
const likeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
  },
  { _id: false }
);

const commentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    username: { type: String, required: true },
    text: { type: String, required: true, trim: true, maxlength: 500 },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const REASONS = ['spam', 'harassment', 'nudity', 'violence', 'other'];

// One per person per post. Never sent to the browser; the app owner reads them in the database.
const reportSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, enum: REASONS, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const postSchema = new mongoose.Schema(
  {
    author: {
      user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      username: { type: String, required: true },
    },
    text: { type: String, trim: true, maxlength: 2000, default: '' },
    imageUrl: { type: String, default: '' },
    shares: { type: Number, default: 0 },
    likes: { type: [likeSchema], default: [] },
    comments: { type: [commentSchema], default: [] },
    reports: { type: [reportSchema], default: [] },
  },
  { timestamps: true }
);

// A user's posts, newest first (profiles and the Following feed).
postSchema.index({ 'author.user': 1, _id: -1 });

module.exports = mongoose.model('Post', postSchema);
module.exports.REASONS = REASONS;
