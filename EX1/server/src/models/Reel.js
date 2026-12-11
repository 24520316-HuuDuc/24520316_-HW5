import mongoose from 'mongoose';

const telemetrySchema = new mongoose.Schema(
  {
    fps: { type: Number, required: true, min: 0, max: 1000 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, required: true },
    frameTimeVarianceMs: { type: Number, default: 0 }
  },
  { _id: false }
);

const reelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 140 },
    playerTag: { type: String, required: true, enum: ['Himass', 'TanVuu'], index: true },
    stage: {
      type: String,
      required: true,
      enum: ['Qualifier', 'Group Stage', 'Grand Final'],
      index: true
    },
    videoUrl: { type: String, required: true },
    posterUrl: { type: String, default: '' },
    capturedAt: { type: Date, required: true },
    serverBanLogAt: { type: Date },
    telemetry: { type: telemetrySchema, required: true },
    sourceNote: { type: String, default: '' },
    endorsements: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

export const Reel = mongoose.model('Reel', reelSchema);
