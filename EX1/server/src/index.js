import 'dotenv/config';
import mongoose from 'mongoose';
import { createApp } from './app.js';
import { AppealSignature } from './models/AppealSignature.js';

const { PORT = 4000, MONGODB_URI, VOTER_HASH_SALT, CORS_ORIGIN = 'http://localhost:5173' } = process.env;

if (!MONGODB_URI) {
  console.error('Thiếu MONGODB_URI trong .env (xem .env.example)');
  process.exit(1);
}
if (!VOTER_HASH_SALT) {
  console.error('Thiếu VOTER_HASH_SALT trong .env (xem .env.example)');
  process.exit(1);
}

await mongoose.connect(MONGODB_URI);
// Bảo đảm unique index tồn tại trước khi nhận request
await AppealSignature.syncIndexes();
console.log('MongoDB connected');

const app = createApp({ corsOrigin: CORS_ORIGIN, voterSalt: VOTER_HASH_SALT });
app.listen(PORT, () => console.log(`API ready on http://localhost:${PORT}`));
