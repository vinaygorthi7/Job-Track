const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (
    !mongoUri ||
    mongoUri.includes('your_mongodb_atlas_connection_string') ||
    mongoUri.includes('<db_password>')
  ) {
    console.error(
      'ERROR: MONGO_URI is not configured in server/.env.\n' +
        'Replace <db_password> with your MongoDB Atlas database user password and restart the server.'
    );
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(mongoUri);
    console.log(`MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
