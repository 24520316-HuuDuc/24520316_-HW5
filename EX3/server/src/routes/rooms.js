import { Router } from 'express';
import { Message, toPublic } from '../models/Message.js';
import { ROOMS, ROOM_IDS } from '../rooms.js';

export const roomsRouter = Router();

const CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁠-⁤﻿]/g;

function requireRoom(req, res, next) {
  if (!ROOM_IDS.includes(req.params.roomId)) return res.status(404).json({ error: 'ROOM_NOT_FOUND' });
  next();
}

roomsRouter.get('/', (_req, res) => res.json({ data: ROOMS }));

/** Lịch sử: 50 tin mới nhất, phân trang ngược bằng ?before=<ISO date> */
roomsRouter.get('/:roomId/messages', requireRoom, async (req, res) => {
  const query = { roomId: req.params.roomId };
  if (req.query.before) {
    const d = new Date(String(req.query.before));
    if (Number.isNaN(d.getTime())) return res.status(400).json({ error: 'INVALID_BEFORE' });
    query.createdAt = { $lt: d };
  }
  const docs = await Message.find(query).sort({ createdAt: -1 }).limit(50).lean();
  res.json({ data: docs.reverse().map(toPublic) });
});

/**
 * Gửi tin. Route CHỈ ghi vào MongoDB — việc phát realtime do Change Stream đảm nhận
 * (một nguồn sự thật: tin nào đã nằm trong DB thì mới được phát).
 */
roomsRouter.post('/:roomId/messages', requireRoom, async (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.replace(CONTROL, '').trim() : '';
  if (!text || text.length > 1000) {
    return res.status(400).json({ error: 'INVALID_TEXT', message: 'Tin nhắn 1–1000 ký tự' });
  }
  const clientId = typeof req.body?.clientId === 'string' ? req.body.clientId.slice(0, 64) : undefined;

  const doc = await Message.create({
    roomId: req.params.roomId,
    text,
    clientId,
    author: { uid: req.user.uid, name: req.user.name, photoURL: req.user.picture }
  });
  res.status(201).json({ data: toPublic(doc) });
});
