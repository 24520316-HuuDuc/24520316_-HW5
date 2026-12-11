import mongoose from 'mongoose';

/**
 * Mỗi document = 1 chữ ký (endorse) của 1 người cho 1 reel.
 * Compound unique index { reelId, voterHash } bảo đảm 1 người chỉ ký 1 lần / reel,
 * ngay cả khi có nhiều request song song (race condition) -> MongoDB ném lỗi E11000.
 */
const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Reel', required: true },
    voterHash: { type: String, required: true, match: /^[a-f0-9]{64}$/ }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true, name: 'uniq_reel_voter' });

export const AppealSignature = mongoose.model('AppealSignature', appealSignatureSchema);
