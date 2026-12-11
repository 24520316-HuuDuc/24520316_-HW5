import express from 'express';
import cors from 'cors';
import { verifyFirebaseToken } from './middleware/verifyFirebaseToken.js';
import { roomsRouter } from './routes/rooms.js';
import { ROOM_IDS, channelFor } from './rooms.js';

/**
 * @param {object} deps
 * @param {{ verifyIdToken: Function }} deps.auth   firebase-admin auth()
 * @param {import('pusher')} deps.pusher
 * @param {string} deps.corsOrigin
 */
export function createApp({ auth, pusher, corsOrigin = 'http://localhost:5175' }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: corsOrigin.split(',').map((s) => s.trim()), allowedHeaders: ['Authorization', 'Content-Type'] }));
  app.use(express.json({ limit: '16kb' }));
  app.use(express.urlencoded({ extended: false, limit: '4kb' })); // pusher-js gửi auth dạng form

  app.get('/api/health', (_req, res) => res.json({ ok: true }));

  const requireAuth = verifyFirebaseToken(auth);

  app.get('/api/me', requireAuth, (req, res) => res.json({ data: req.user }));
  app.use('/api/rooms', requireAuth, roomsRouter);

  /**
   * Xác thực kênh private của Pusher — chỉ user đã đăng nhập Firebase mới subscribe được,
   * và chỉ được vào đúng 2 phòng hợp lệ.
   */
  app.post('/api/pusher/auth', requireAuth, (req, res) => {
    const socketId = req.body?.socket_id;
    const channel = req.body?.channel_name;
    const allowed = ROOM_IDS.map(channelFor);
    if (!socketId || !allowed.includes(channel)) return res.status(403).json({ error: 'FORBIDDEN_CHANNEL' });
    res.json(pusher.authorizeChannel(socketId, channel));
  });

  app.use((req, res) => res.status(404).json({ error: 'NOT_FOUND', path: req.path }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err?.name === 'ValidationError') return res.status(400).json({ error: 'VALIDATION_ERROR' });
    console.error('[api error]', err);
    res.status(500).json({ error: 'INTERNAL_ERROR' });
  });

  return app;
}
