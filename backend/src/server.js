import http from 'node:http';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { initSocket } from './socket.js';
import { seedDatabaseIfEmpty } from './seed.js';

dotenv.config();

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bloodconnect';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

async function start() {
  await mongoose.connect(MONGO_URI);
  console.log(`Connected to MongoDB at ${MONGO_URI}`);

  await seedDatabaseIfEmpty();

  const app = createApp();
  const server = http.createServer(app);
  initSocket(server, CLIENT_URL);

  server.listen(PORT, () => {
    console.log(`BloodConnect API & Socket.IO server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
