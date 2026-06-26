const mongoose = require('mongoose');

/**
 * Connect to MongoDB using Mongoose.
 * Reengineered from: legacy direct MySQL connection via PHP MySQL class.
 * Modern equivalent: Mongoose ODM with async/await and proper error handling.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
