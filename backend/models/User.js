const mongoose = require('mongoose');

// Collection 1 of 2: users
const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, minlength: 3, maxlength: 20 },
    // Lower-cased copy so "Ravi" and "ravi" cannot both be registered.
    usernameKey: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    avatarUrl: { type: String, default: '' },
    // Shared demo accounts (see seed/demo.js).
    isDemo: { type: Boolean, default: false },
    // Who this user follows. Kept here so users and posts stay the only two collections.
    following: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: [] },
  },
  { timestamps: true }
);

userSchema.index({ following: 1 }); // follower counts

userSchema.methods.toPublic = function () {
  return { id: this._id.toString(), username: this.username, email: this.email, avatarUrl: this.avatarUrl || '', isDemo: Boolean(this.isDemo) };
};

module.exports = mongoose.model('User', userSchema);
