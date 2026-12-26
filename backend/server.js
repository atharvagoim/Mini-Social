require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const required = ['MONGO_URI', 'JWT_SECRET'];
// Uploads on local disk are lost on redeploy, so production needs Cloudinary.
if (process.env.NODE_ENV === 'production') required.push('CLOUDINARY_URL', 'CLIENT_URL');

const missing = required.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(', ')}`);
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    // Express 5 passes listen errors (e.g. port in use) to this callback.
    app.listen(PORT, (err) => {
      if (err) {
        console.error(`Could not start on port ${PORT}:`, err.message);
        process.exit(1);
      }
      console.log(`API running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Database connection failed:', err.message);
    process.exit(1);
  });
