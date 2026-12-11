import { Router } from 'express';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { Reel } from '../models/Reel.js';
import { AppealSignature } from '../models/AppealSignature.js';

export const reelsRouter = Router();

const PLAYERS = ['Himass', 'TanVuu'];
const STAGES = ['Qualifier', 'Group Stage', 'Grand Final'];

function hashVoter(voterId, salt) {
  return crypto.createHash('sha256').update(`${salt}:${voterId}`).digest('hex');
}

/** GET /api/v2/reels?player=Himass&stage=Grand%20Final */
reelsRouter.get('/', async (req, res) => {
  const filter = {};
  const { player, stage } = req.query;
  if (player && player !== 'all') {
    if (!PLAYERS.includes(player)) return res.status(400).json({ error: 'INVALID_PLAYER' });
    filter.playerTag = player;
  }
  if (stage && stage !== 'all') {
    if (!STAGES.includes(stage)) return res.status(400).json({ error: 'INVALID_STAGE' });
    filter.stage = stage;
  }
  const reels = await Reel.find(filter).sort({ capturedAt: 1 }).lean();
  res.json({ data: reels, count: reels.length });
});

/** GET /api/v2/reels/:id */
reelsRouter.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ error: 'INVALID_ID' });
  const reel = await Reel.findById(req.params.id).lean();
  if (!reel) return res.status(404).json({ error: 'REEL_NOT_FOUND' });
  res.json({ data: reel });
});

/**
 * PATCH /api/v2/reels/:id/endorse
 * Body: { "voterId": "<id ẩn danh do client tạo, lưu localStorage>" }
 *
 * Idempotent:
 *  1. Insert AppealSignature {reelId, voterHash}. Unique index chặn trùng -> E11000 -> 409.
 *  2. Chỉ khi insert thành công mới $inc endorsements (atomic, không read-modify-write).
 *  => Gửi lại cùng request N lần thì bộ đếm chỉ tăng đúng 1.
 */
reelsRouter.patch('/:id/endorse', async (req, res) => {
  const { id } = req.params;
  const voterId = typeof req.body?.voterId === 'string' ? req.body.voterId.trim() : '';

  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ error: 'INVALID_ID' });
  if (voterId.length < 8 || voterId.length > 128) {
    return res.status(400).json({ error: 'INVALID_VOTER_ID', message: 'voterId phải dài 8-128 ký tự' });
  }

  const exists = await Reel.exists({ _id: id });
  if (!exists) return res.status(404).json({ error: 'REEL_NOT_FOUND' });

  const voterHash = hashVoter(voterId, req.app.locals.voterSalt);

  try {
    await AppealSignature.create({ reelId: id, voterHash });
  } catch (err) {
    if (err?.code === 11000) {
      const reel = await Reel.findById(id, { endorsements: 1 }).lean();
      return res.status(409).json({
        error: 'ALREADY_ENDORSED',
        message: 'Bạn đã ký ủng hộ reel này rồi',
        endorsements: reel?.endorsements ?? 0
      });
    }
    throw err;
  }

  const updated = await Reel.findByIdAndUpdate(
    id,
    { $inc: { endorsements: 1 } },
    { new: true, projection: { endorsements: 1 } }
  ).lean();

  res.status(200).json({ ok: true, endorsements: updated.endorsements });
});
