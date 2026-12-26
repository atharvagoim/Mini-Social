const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { v2: cloudinary } = require('cloudinary');
const httpError = require('./httpError');

const UPLOADS = path.join(__dirname, '..', 'uploads');

/** Checks the file's leading bytes, because the browser-sent MIME type can be faked. */
const detectExtension = (buf) => {
  if (buf.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.subarray(0, 4).toString() === 'GIF8') return 'gif';
  if (buf.subarray(0, 4).toString() === 'RIFF' && buf.subarray(8, 12).toString() === 'WEBP') return 'webp';
  return null;
};

/**
 * Saves an uploaded image and returns its public URL.
 * `options` go to Cloudinary, e.g. a folder and a crop; the local fallback stores the file as is.
 */
module.exports = async (file, req, options = { folder: 'social-posts' }) => {
  const ext = detectExtension(file.buffer);
  if (!ext) throw httpError(400, 'Only JPG, PNG, GIF or WEBP images are allowed');

  if (process.env.CLOUDINARY_URL) {
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(options, (err, result) =>
          err ? reject(err) : resolve(result.secure_url)
        )
        .end(file.buffer);
    });
  }

  // Local development fallback.
  const name = `${crypto.randomUUID()}.${ext}`;
  await fs.mkdir(UPLOADS, { recursive: true });
  await fs.writeFile(path.join(UPLOADS, name), file.buffer);
  return `${req.protocol}://${req.get('host')}/uploads/${name}`;
};

/** Deletes an image this app stored. Best effort: a failure is logged, never thrown. */
module.exports.removeImage = async (url) => {
  try {
    // Only this app's folders, and only names it generated, can match.
    const cloud = url?.match(/res\.cloudinary\.com\/.+\/upload\/(?:v\d+\/)?(social-[a-z]+\/[^./]+)\.[a-z0-9]+$/i);
    if (cloud) return void (await cloudinary.uploader.destroy(cloud[1]));
    const local = url?.match(/\/uploads\/([0-9a-f-]+\.(?:jpg|png|gif|webp))$/i);
    if (local) await fs.unlink(path.join(UPLOADS, local[1]));
  } catch (err) {
    console.error('Could not delete old image:', err.message);
  }
};
