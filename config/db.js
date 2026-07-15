const mongoose = require('mongoose');

let mongod = null;

const connectDB = async () => {
  try {
    let dbUrl = process.env.MONGO_URI || 'mongodb://localhost:27017/bookstore';

    // If it's a local address, we test connection first. If it fails, we fall back to memory server.
    if (dbUrl.includes('localhost') || dbUrl.includes('127.0.0.1')) {
      try {
        console.log(`Connecting to local MongoDB: ${dbUrl}...`);
        const conn = await mongoose.connect(dbUrl, {
          serverSelectionTimeoutMS: 2000,
        });
        console.log(`MongoDB Connected (Local): ${conn.connection.host}`);
        return;
      } catch (err) {
        console.log('Local MongoDB not running. Attempting to start in-memory MongoDB...');
        try {
          const { MongoMemoryServer } = require('mongodb-memory-server');
          mongod = await MongoMemoryServer.create();
          dbUrl = mongod.getUri();
        } catch (memErr) {
          console.error(`Could not start MongoMemoryServer: ${memErr.message}`);
          throw err; // throw original connection error
        }
      }
    }

    const conn = await mongoose.connect(dbUrl);
    console.log(`MongoDB Connected: ${conn.connection.host}`);

    if (mongod) {
      console.log('In-memory MongoDB active. Connection string:', dbUrl);
      // Auto seed in-memory database
      setTimeout(async () => {
        try {
          const Book = require('../models/Book');
          const count = await Book.countDocuments({});
          if (count === 0) {
            console.log('In-memory DB is empty. Running inline seed script...');
            const { seedDatabaseInline } = require('../scripts/seed_inline');
            await seedDatabaseInline();
          }
        } catch (seedErr) {
          console.error('Failed to auto-seed in-memory DB:', seedErr.message);
        }
      }, 500);
    }
  } catch (error) {
    console.error(`Database connection error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
