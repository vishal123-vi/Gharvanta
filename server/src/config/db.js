import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * Connect to MongoDB Atlas (or a temporary in-memory MongoDB server when MONGO_URI is unset).
 */
export async function connectDB() {
  if (env.mongoUri) {
    const conn = await mongoose.connect(env.mongoUri);
    console.log(`MongoDB Atlas connected: ${conn.connection.host}`);
    return { usingMemoryServer: false };
  }

  if (env.nodeEnv === 'production') {
    throw new Error('MONGO_URI is required in production; refusing to use an in-memory database.');
  }

  try {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const memServer = await MongoMemoryServer.create();
    const uri = memServer.getUri();
    const conn = await mongoose.connect(uri);
    console.log(
      `MONGO_URI not set — using temporary in-memory MongoDB (${conn.connection.host}). Add MONGO_URI in server/.env for MongoDB Atlas.`
    );
    return { usingMemoryServer: true };
  } catch {
    throw new Error(
      'MONGO_URI is missing. Copy server/.env.example to server/.env and add your MongoDB Atlas connection string.'
    );
  }
}
