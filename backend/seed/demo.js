/**
 * Demo account: one shared guest login plus a few sample friends with posts, likes and comments.
 * Seeded the first time someone opens the demo; after that it only looks the guest up.
 */
const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Post = require('../models/Post');
const httpError = require('../utils/httpError');
const storeImage = require('../utils/storeImage');

const GUEST = 'demo_guest';
const FRIENDS = ['maya_sketches', 'leo_outside', 'priya_kitchen', 'sam_builds', 'noor_reads'];
const NAMES = [GUEST, ...FRIENDS];
const [MAYA, LEO, PRIYA, SAM, NOOR] = FRIENDS;

// [author, hours ago, text, image, liked by, comments as [author, text, minutes after the post]]
const POSTS = [
  [LEO, 1.5, 'Caught the last light from the ridge tonight. Worth every step of the climb 🌄 #sunset #hiking', 'sunset.jpg',
    [MAYA, PRIYA, SAM, NOOR, GUEST], [[MAYA, 'This colour is unreal', 12], [NOOR, 'Saving this as my wallpaper', 40]]],
  [PRIYA, 3, 'Sunday experiment: cardamom buns. The whole flat smells incredible. #baking', '',
    [LEO, NOOR], [[SAM, 'Recipe please!', 20], [PRIYA, 'Flour, butter, a lot of cardamom and some patience 😄', 35]]],
  [MAYA, 5, 'New poster for the neighbourhood art walk. Playing with bold shapes this time. #design #artwalk', 'poster.jpg',
    [LEO, PRIYA, SAM, GUEST], [[GUEST, 'Love the colours!', 30], [LEO, 'Printing one for my desk', 55]]],
  [SAM, 8, "Shipped my first side project today. It's tiny, it's buggy, and I'm very proud of it. #buildinpublic", '',
    [MAYA, LEO, PRIYA, NOOR, GUEST], [[NOOR, 'Congrats Sam! 🎉', 15]]],
  [NOOR, 20, 'Reading by the window again. Current favourite: anything with a lighthouse on the cover. #books', 'night.jpg',
    [MAYA, LEO], []],
  [GUEST, 26, 'Hello everyone! Just joined and already loving it here 👋 #newhere', '',
    [MAYA, SAM, NOOR], [[MAYA, 'Welcome! 👋', 10], [LEO, "Glad you're here", 90]]],
  [LEO, 30, 'Morning swim before work. Cold, but the best way to wake up. #swimming', 'beach.jpg', [PRIYA, GUEST], []],
  [PRIYA, 48, 'Market haul: tomatoes, basil and far too many peaches. #marketday', '', [MAYA], [[NOOR, 'Peach crumble incoming?', 25]]],
  [MAYA, 72, 'Quick doodle while waiting for the bus. Tiny habit, big difference. #sketch', '', [NOOR], []],
  [SAM, 84, 'Hot take: the best feature is the one you delete. #coding', '', [LEO, NOOR], [[PRIYA, 'Strong words. I agree.', 60]]],
  [NOOR, 100, 'Library sale haul 📚 Five books for the price of a coffee. #books #library', '', [MAYA, PRIYA, GUEST], []],
  [LEO, 120, 'Trail recommendations? Looking for somewhere new to hike next weekend. #hiking', '',
    [SAM], [[MAYA, 'The coastal path! Bring snacks.', 45], [SAM, 'Anywhere with a café at the end', 80]]],
];

// Who follows whom in the demo, so the Following feed and profile counts have something to show.
const FOLLOWS = {
  [GUEST]: [LEO, MAYA, NOOR],
  [MAYA]: [LEO, PRIYA, GUEST],
  [LEO]: [MAYA, SAM, GUEST],
  [PRIYA]: [MAYA, NOOR],
  [SAM]: [LEO, PRIYA, NOOR, GUEST],
  [NOOR]: [MAYA, PRIYA],
};

/** Adds the demo follows once (also for demos seeded before follows existed). */
async function ensureFollows() {
  const users = await User.find({ usernameKey: { $in: NAMES }, isDemo: true }).select('usernameKey following').lean();
  const byName = Object.fromEntries(users.map((u) => [u.usernameKey, u]));
  if (users.length !== NAMES.length || byName[MAYA].following?.length) return;
  await User.bulkWrite(Object.entries(FOLLOWS).map(([from, tos]) => ({
    updateOne: {
      filter: { _id: byName[from]._id },
      update: { $addToSet: { following: { $each: tos.map((to) => byName[to]._id) } } },
    },
  })));
}

/** Gives each demo account its portrait (also for demos seeded before they had one). */
async function ensureAvatars(req) {
  const missing = await User.find({ usernameKey: { $in: NAMES }, isDemo: true, avatarUrl: { $in: ['', null] } });
  for (const user of missing) {
    const buffer = await fs.readFile(path.join(__dirname, 'avatars', `${user.usernameKey}.jpg`));
    const avatarUrl = await storeImage({ buffer }, req, {
      folder: 'social-avatars',
      transformation: [{ width: 256, height: 256, crop: 'fill', gravity: 'face' }],
    });
    await User.updateOne({ _id: user._id }, { avatarUrl });
  }
}

/** An ObjectId carrying the given time, so seeded posts sort by age like real ones. */
const idAt = (date) =>
  new mongoose.Types.ObjectId(Math.floor(date / 1000).toString(16).padStart(8, '0') + crypto.randomBytes(8).toString('hex'));

async function seed(req) {
  // A real account with one of these names would make the demo log in as a stranger.
  if (await User.exists({ usernameKey: { $in: NAMES }, isDemo: { $ne: true } }))
    throw httpError(503, 'The demo is not available right now');

  // Nobody can log in to these accounts with a password.
  const passwordHash = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 10);
  const users = {};
  for (const username of FRIENDS) {
    users[username] = await User.findOneAndUpdate(
      { usernameKey: username, isDemo: true },
      { $setOnInsert: { username, email: `${username}@demo.invalid`, passwordHash } },
      { upsert: true, returnDocument: 'after' }
    );
  }
  // The guest is created last: its existence means the seed finished.
  users[GUEST] = { _id: new mongoose.Types.ObjectId() };

  await Post.deleteMany({ 'author.username': { $in: NAMES } }); // leftovers of an interrupted seed

  const images = {};
  for (const name of new Set(POSTS.map((p) => p[3]).filter(Boolean))) {
    const buffer = await fs.readFile(path.join(__dirname, 'images', name));
    images[name] = await storeImage({ buffer }, req);
  }

  const now = Date.now();
  const ref = (name) => ({ user: users[name]._id, username: name });
  await Post.collection.insertMany(POSTS.map(([author, hours, text, image, likes, comments]) => {
    const at = new Date(now - hours * 3600e3);
    return {
      _id: idAt(at),
      author: ref(author),
      text,
      imageUrl: image ? images[image] : '',
      likes: likes.map(ref),
      comments: comments.map(([name, body, minutes]) => ({
        _id: idAt(new Date(+at + minutes * 60e3)), ...ref(name), text: body, createdAt: new Date(+at + minutes * 60e3),
      })),
      createdAt: at,
      updatedAt: at,
    };
  }));

  await User.create({
    _id: users[GUEST]._id, username: GUEST, usernameKey: GUEST, email: `${GUEST}@demo.invalid`, passwordHash, isDemo: true,
  });
}

let preparing = null; // one set-up at a time in this process

/** Returns the demo guest, seeding the sample data first if needed. */
exports.demoUser = async (req) => {
  const find = () => User.findOne({ usernameKey: GUEST, isDemo: true });
  preparing ??= (async () => {
    if (!(await find())) await seed(req);
    await ensureFollows();
    // A missing picture should not stop anyone opening the demo; the next visit retries.
    await ensureAvatars(req).catch((err) => console.error('Demo pictures not set:', err.message));
  })().finally(() => { preparing = null; });
  await preparing;
  return find();
};

/** Usernames reserved for the demo. */
exports.isDemoName = (usernameKey) => NAMES.includes(usernameKey);
