import { fileURLToPath } from 'node:url';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';

vi.mock('dotenv', () => ({ default: { config: () => ({ parsed: {} }) } }));

// env.mongoUri keeps the loopback placeholder captured at import. Tests connect
// directly to the generated URI in beforeAll, never through that snapshot.
const dbName = 'careertrack_test';
Object.assign(process.env, {
  NODE_ENV: 'test',
  MONGODB_URI: 'mongodb://127.0.0.1:1/careertrack_test',
  JWT_SECRET: 'test-jwt-secret-key-at-least-32-characters-long',
  JWT_EXPIRES_IN: '7d',
  COOKIE_SECURE: 'false',
  COOKIE_SAME_SITE: 'lax',
  CLIENT_URL: 'http://localhost:5173,http://127.0.0.1:5173',
  PORT: '5000',
});

let mongoServer;
let client;
let database;

beforeAll(async () => {
  if (mongoose.connection.readyState !== 0) throw new Error('Expected disconnected Mongoose');
  mongoServer = await MongoMemoryServer.create({
    instance: { ip: '127.0.0.1' },
    binary: {
      downloadDir: fileURLToPath(new URL('../node_modules/.cache/mongodb-binaries/', import.meta.url)),
    },
  });
  const uri = mongoServer.getUri(dbName);
  if (uri !== `mongodb://127.0.0.1:${mongoServer.instanceInfo.port}/${dbName}`) {
    throw new Error('Unexpected MongoMemoryServer address');
  }
  process.env.MONGODB_URI = uri;
  await mongoose.connect(uri);
  client = mongoose.connection.getClient();
  database = mongoose.connection.db;
  assertIsolated();
});

function assertIsolated() {
  const connection = mongoose.connection;
  if (!client || !database || connection.readyState !== 1 ||
      connection.getClient() !== client || connection.db !== database ||
      database.databaseName !== dbName || connection.host !== '127.0.0.1' ||
      connection.port !== mongoServer.instanceInfo?.port) {
    throw new Error('Refusing database operations outside the isolated test instance');
  }
}

afterEach(async () => {
  assertIsolated();
  for (const key of Object.keys(mongoose.connection.collections)) {
    await database.collection(key).deleteMany({});
  }
});

afterAll(async () => {
  try {
    if (client) await client.close();
  } finally {
    await mongoServer?.stop();
  }
});
