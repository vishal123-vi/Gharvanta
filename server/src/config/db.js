import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connect to MongoDB Atlas using Mongoose.
 */
export async function connectDB() {
  if (!env.mongoUri) {
    throw new Error(
      'MONGO_URI is missing. Copy server/.env.example to server/.env and add your MongoDB Atlas connection string.'
    );
  }

  const conn = await mongoose.connect(env.mongoUri);
  console.log(`MongoDB Atlas connected: ${conn.connection.host}`);
  return conn;
}
