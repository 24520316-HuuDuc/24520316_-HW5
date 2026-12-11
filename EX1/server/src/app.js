import express from 'express';
import cors from 'cors';
import { reelsRouter } from './routes/reels.js';

export function createApp({ corsOrigin = '*', voterSalt = 'dev-salt' } = {}) {
  const app = express();
  app.locals.voterSalt = voterSalt;

  app.use(cors({ origin: corsOrigin.split(',').map((s) => s.trim()) }));
  app.use(express.json({ limit: '10kb' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true, ts: Date.now() }));
  app.use('/api/v2/reels', reelsRouter);

  // Express 5: lỗi từ async handler tự động được chuyển tới error middleware
  app.use((req, res) => res.status(404).json({ error: 'NOT_FOUND', path: req.path }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error('[api error]', err);
    res.status(err.status || 500).json({ error: 'INTERNAL_ERROR' });
  });

  return app;
}
