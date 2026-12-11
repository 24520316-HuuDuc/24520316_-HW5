// Test guard 401 không cần MongoDB/Firebase thật (dùng auth giả). Chạy: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';

const GOOD = 'aaa.bbb.ccc';
const fakeAuth = {
  async verifyIdToken(token) {
    if (token === GOOD) return { uid: 'u1', name: 'Tester' };
    throw new Error('invalid');
  }
};
const fakePusher = { authorizeChannel: (s, c) => ({ auth: `key:${s}:${c}` }) };

let server, base;
before(() => {
  server = createApp({ auth: fakeAuth, pusher: fakePusher, corsOrigin: '*' }).listen(0);
  base = `http://127.0.0.1:${server.address().port}`;
});
after(() => server.close());

test('không có token -> 401', async () => {
  const r = await fetch(`${base}/api/me`);
  assert.equal(r.status, 401);
});

test('token sai định dạng -> 401', async () => {
  const r = await fetch(`${base}/api/me`, { headers: { Authorization: 'Bearer abc' } });
  assert.equal(r.status, 401);
});

test('token không hợp lệ -> 401', async () => {
  const r = await fetch(`${base}/api/me`, { headers: { Authorization: 'Bearer x.y.z' } });
  assert.equal(r.status, 401);
});

test('token hợp lệ -> 200 + user', async () => {
  const r = await fetch(`${base}/api/me`, { headers: { Authorization: `Bearer ${GOOD}` } });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).data.uid, 'u1');
});

test('pusher auth chỉ cho kênh phòng hợp lệ', async () => {
  const headers = { Authorization: `Bearer ${GOOD}`, 'Content-Type': 'application/x-www-form-urlencoded' };
  const ok = await fetch(`${base}/api/pusher/auth`, { method: 'POST', headers, body: 'socket_id=1.2&channel_name=private-room-appeal-hub' });
  assert.equal(ok.status, 200);
  const bad = await fetch(`${base}/api/pusher/auth`, { method: 'POST', headers, body: 'socket_id=1.2&channel_name=private-room-secret' });
  assert.equal(bad.status, 403);
  const anon = await fetch(`${base}/api/pusher/auth`, { method: 'POST', body: 'socket_id=1.2&channel_name=private-room-appeal-hub' });
  assert.equal(anon.status, 401);
});

test('phòng không tồn tại -> 404 (sau khi qua auth)', async () => {
  const r = await fetch(`${base}/api/rooms/khong-co/messages`, { headers: { Authorization: `Bearer ${GOOD}` } });
  assert.equal(r.status, 404);
});
