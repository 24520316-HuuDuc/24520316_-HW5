import 'dotenv/config';
import mongoose from 'mongoose';
import Pusher from 'pusher';
import { initializeApp, cert } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { createApp } from './app.js';
import { startMessageStream } from './realtime/changeStream.js';

const REQUIRED = [
  'MONGODB_URI',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
  'PUSHER_APP_ID',
  'PUSHER_KEY',
  'PUSHER_SECRET',
  'PUSHER_CLUSTER'
];
const missing = REQUIRED.filter((k) => !process.env[k]);
if (missing.length) {
  console.error(`Thiếu biến môi trường: ${missing.join(', ')} (xem .env.example)`);
  process.exit(1);
}

const env = process.env;

initializeApp({
  credential: cert({
    projectId: env.FIREBASE_PROJECT_ID,
    clientEmail: env.FIREBASE_CLIENT_EMAIL,
    privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
  })
});

const pusher = new Pusher({
  appId: env.PUSHER_APP_ID,
  key: env.PUSHER_KEY,
  secret: env.PUSHER_SECRET,
  cluster: env.PUSHER_CLUSTER,
  useTLS: true
});

await mongoose.connect(env.MONGODB_URI);
console.log('MongoDB connected');
const stopStream = startMessageStream(pusher);

const app = createApp({ auth: getAuth(), pusher, corsOrigin: env.CORS_ORIGIN });
const port = Number(env.PORT) || 4000;
const server = app.listen(port, () => console.log(`API ready on :${port}`));

async function shutdown() {
  await stopStream();
  server.close();
  await mongoose.disconnect();
  process.exit(0);
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
