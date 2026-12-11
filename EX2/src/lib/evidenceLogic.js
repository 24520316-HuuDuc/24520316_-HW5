import { BAN_EVENTS, EVIDENCE } from '../data/evidence.js';

/** Logic dùng chung cho cả giao diện người dùng và WebMCP tools (một nguồn sự thật). */
export function queryTelemetry({ player, stage, evidenceId } = {}) {
  return EVIDENCE.filter(
    (e) =>
      (!player || e.player === player) &&
      (!stage || e.stage === stage) &&
      (!evidenceId || e.id === evidenceId)
  ).map((e) => {
    const fpsStability = 1 - e.frames.droppedFrames / e.frames.totalFrames;
    return {
      id: e.id,
      player: e.player,
      stage: e.stage,
      capturedAt: e.capturedAt,
      recordedFps: e.frames.recordedFps,
      fpsStabilityPct: Math.round(fpsStability * 100000) / 1000,
      verticalRecoilDegMean: e.recoil.verticalDegMean,
      verticalRecoilDegStd: e.recoil.verticalDegStd,
      desyncMs: e.sync.audioVideoOffsetMs,
      flags: [
        e.frames.recordedFps < 59.5 && 'LOW_FPS',
        fpsStability < 0.999 && 'FRAME_DROPS',
        e.sync.audioVideoOffsetMs > 33 && 'DESYNC_GT_2_FRAMES'
      ].filter(Boolean)
    };
  });
}

export function compareTimeline({ player }) {
  const ban = BAN_EVENTS.find((b) => b.player === player);
  if (!ban) return { player, error: 'NO_BAN_EVENT' };
  const banAt = new Date(ban.bannedAt).getTime();

  const rows = EVIDENCE.filter((e) => e.player === player).map((e) => {
    // Hiệu chỉnh đồng hồ handcam về giờ server
    const serverAligned = new Date(e.capturedAt).getTime() + e.sync.handcamToServerOffsetMs;
    const deltaSec = Math.round((banAt - serverAligned) / 100) / 10;
    return { id: e.id, stage: e.stage, serverAlignedAt: new Date(serverAligned).toISOString(), secondsBeforeBan: deltaSec };
  });
  const before = rows.filter((r) => r.secondsBeforeBan > 0).sort((a, b) => a.secondsBeforeBan - b.secondsBeforeBan);
  return {
    player,
    ban: { ...ban },
    evidence: rows,
    closestEvidenceBeforeBan: before[0] ?? null,
    note: 'Dữ liệu DEMO — cần thay bằng log server và clip thật.'
  };
}
