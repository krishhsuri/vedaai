import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/vedaai';

let isConnected = false;
let useMemoryDb = false;

export async function connectMongoDB(): Promise<void> {
  if (isConnected || useMemoryDb) return;

  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 2000 });
    isConnected = true;
    console.log('✅ MongoDB connected');
  } catch (error) {
    console.warn('⚠️ MongoDB connection failed, falling back to local file database:', (error as Error).message);
    useMemoryDb = true;
  }
}

export function isUsingMemoryDb(): boolean {
  return useMemoryDb;
}

export default mongoose;
