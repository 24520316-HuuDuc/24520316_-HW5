import mongoose from 'mongoose';
import { ROOM_IDS } from '../rooms.js';

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, enum: ROOM_IDS },
    text: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
    author: {
      uid: { type: String, required: true },
      name: { type: String, default: 'Ẩn danh', maxlength: 80 },
      photoURL: { type: String, default: '' }
    },
    clientId: { type: String, maxlength: 64 } // để client khử trùng tin "optimistic"
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

messageSchema.index({ roomId: 1, createdAt: -1 });

export const Message = mongoose.model('Message', messageSchema);

export function toPublic(doc) {
  return {
    _id: String(doc._id),
    roomId: doc.roomId,
    text: doc.text,
    author: { uid: doc.author.uid, name: doc.author.name, photoURL: doc.author.photoURL },
    clientId: doc.clientId,
    createdAt: doc.createdAt
  };
}
