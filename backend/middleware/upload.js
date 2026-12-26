const multer = require('multer');

// Keep the file in memory; utils/storeImage decides where it goes.
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
});

module.exports = upload.single('image');
module.exports.avatar = upload.single('avatar');
