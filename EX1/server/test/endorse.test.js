// Chạy: npm test  (mongodb-memory-server tự tải MongoDB binary lần đầu, cần Internet)
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Reel } from '../src/models/Reel.js';
import { AppealSignature } from '../src/models/AppealSignature.js';
import { reelsSeed } from '../src/data/reels.seed.js';

let mongo, server, base, reelId;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  await AppealSignature.syncIndexes();
  const [reel] = await Reel.insertMany(reelsSeed);
  reelId = reel._id.toString();
  server = createApp({ voterSalt: 'test' }).listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server?.close();
  await mongoose.disconnect();
  await mongo?.stop();
});

const endorse = (id, voterId) =>
  fetch(`${base}/api/v2/reels/${id}/endorse`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ voterId })
  });

test('lần ký đầu tiên trả 200 và tăng đúng 1', async () => {
  const res = await endorse(reelId, 'voter-aaaa-1111');
  assert.equal(res.status, 200);
  assert.equal((await res.json()).endorsements, 1);
});

test('ký lại cùng voter trả 409 (E11000) và không tăng', async () => {
  const res = await endorse(reelId, 'voter-aaaa-1111');
  assert.equal(res.status, 409);
  assert.equal((await res.json()).endorsements, 1);
});

test('20 request song song cùng voter chỉ tăng đúng 1', async () => {
  const results = await Promise.all(Array.from({ length: 20 }, () => endorse(reelId, 'voter-bbbb-2222')));
  const codes = results.map((r) => r.status);
  assert.equal(codes.filter((c) => c === 200).length, 1);
  assert.equal(codes.filter((c) => c === 409).length, 19);
  const reel = await Reel.findById(reelId).lean();
  assert.equal(reel.endorsements, 2);
});

test('id sai định dạng -> 400, reel không tồn tại -> 404', async () => {
  assert.equal((await endorse('abc', 'voter-cccc-3333')).status, 400);
  assert.equal((await endorse(new mongoose.Types.ObjectId().toString(), 'voter-cccc-3333')).status, 404);
});

test('lọc theo player', async () => {
  const res = await fetch(`${base}/api/v2/reels?player=TanVuu`);
  const body = await res.json();
  assert.ok(body.data.every((r) => r.playerTag === 'TanVuu'));
});
