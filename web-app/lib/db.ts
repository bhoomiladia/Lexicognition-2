import mongoose from 'mongoose';

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  // Use var for global augmentation
  var mongoose: MongooseCache | undefined;
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error('Please define MONGODB_URI in .env.local');
}

/**
 * We ensure global.mongoose is initialized immediately.
 * In Next.js, this global persists during development HMR.
 */
global.mongoose ??= { conn: null, promise: null };
const cached = global.mongoose;

export async function dbConnect() {
  // 1. Check if we already have a connection
  if (cached.conn) {
    return cached.conn;
  }

  // 2. If no promise exists, start the connection
  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    // We use MONGODB_URI! because we already checked its existence above
    cached.promise = mongoose.connect(MONGODB_URI!, opts).then((m) => {
      return m;
    });
  }

  // 3. Wait for the promise and cache the connection
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null; // Reset promise on error so we can try again
    throw e;
  }

  return cached.conn;
}

export default dbConnect;