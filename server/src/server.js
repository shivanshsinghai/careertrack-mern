import { createApp } from './app.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';
import { env, validateEnv } from './config/env.js';

async function startServer() {
  validateEnv();
  await connectDatabase(env.mongoUri);
  console.log('Connected to MongoDB.');

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`CareerTrack API listening on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async (signal) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      console.log('Database connection closed. Exiting.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

startServer().catch((error) => {
  console.error('Failed to start CareerTrack server:', error.message);
  process.exit(1);
});
