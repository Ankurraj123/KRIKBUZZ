import mongoose from 'mongoose';

let cachedPromise = null;

export async function connectDB(uri) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (!cachedPromise) {
    mongoose.set('strictQuery', true);
    cachedPromise = mongoose.connect(uri, {
      maxPoolSize: 20,
      serverSelectionTimeoutMS: 20000,
    });
  }
  try {
    await cachedPromise;
  } catch (err) {
    cachedPromise = null;
    throw err;
  }
  return mongoose.connection;
}

export async function disconnectDB() {
  cachedPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
