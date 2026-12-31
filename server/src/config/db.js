import mongoose from 'mongoose';

const connectivityErrors = new Set([
  'MongoServerSelectionError',
  'MongooseServerSelectionError',
  'MongoNetworkError',
  'MongoNetworkTimeoutError',
]);

export function isConnectivityError(error) {
  return error instanceof mongoose.mongo.MongoNetworkError ||
    connectivityErrors.has(error?.name) ||
    (error?.name === 'MongooseError' &&
      /^(?:Connection operation|Operation `[^`]+\(\)`) buffering timed out after \d+ms$/.test(error.message));
}

export function isDatabaseError(error) {
  return error instanceof mongoose.Error || /^Mongo/.test(error?.name);
}

export function logFailure(event, error) {
  const category = isConnectivityError(error) ? 'connectivity'
    : isDatabaseError(error) ? 'database' : 'unknown';
  console.error(event, category);
}

const monitored = new WeakSet();

function monitor(connection) {
  if (monitored.has(connection)) return;
  connection.on('disconnected', () => console.warn('MongoDB disconnected'));
  connection.on('reconnected', () => console.info('MongoDB reconnected'));
  connection.on('error', (error) => logFailure('MongoDB error', error));
  monitored.add(connection);
}

export async function databaseReady() {
  const { connection } = mongoose;
  if (connection.readyState !== 1 || !connection.db) return false;
  try {
    const result = await connection.db.command({ ping: 1 }, { timeoutMS: 1000 });
    return result.ok === 1;
  } catch {
    return false;
  }
}

export async function connectDatabase(uri) {
  if (!uri) {
    throw new Error('MONGODB_URI is required to connect to MongoDB.');
  }

  mongoose.set('strictQuery', true);
  monitor(mongoose.connection);

  const connection = await mongoose.connect(uri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 10000,
  });

  return connection;
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
