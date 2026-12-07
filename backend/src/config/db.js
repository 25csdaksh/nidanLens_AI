import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDB() {
  if (mongoose.connection.readyState >= 1) return;
  mongoose.connection.on('error', (err) => {
    console.error('MongoDB connection error:', err.message);
  });
  await mongoose.connect(env.mongodbUri);
  console.log('MongoDB connected');
}

export async function disconnectDB() {
  if (mongoose.connection.readyState === 0) return;
  await mongoose.connection.close();
  console.log('MongoDB disconnected');
}
