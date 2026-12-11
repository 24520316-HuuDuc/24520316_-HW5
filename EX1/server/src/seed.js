import 'dotenv/config';
import mongoose from 'mongoose';
import { Reel } from './models/Reel.js';
import { AppealSignature } from './models/AppealSignature.js';
import { reelsSeed } from './data/reels.seed.js';

await mongoose.connect(process.env.MONGODB_URI);
await Promise.all([Reel.deleteMany({}), AppealSignature.deleteMany({})]);
await AppealSignature.syncIndexes();
const docs = await Reel.insertMany(reelsSeed);
console.log(`Seeded ${docs.length} reels`);
await mongoose.disconnect();
