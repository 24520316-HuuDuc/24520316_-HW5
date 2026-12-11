/**
 * DỮ LIỆU MẪU (DEMO).
 * - Bối cảnh: báo chí (Tiền Phong) đưa tin Himass & TanVuu từng nhận "global ban" PUBG: Battlegrounds.
 * - Mốc ban 23/09/2026 theo đề bài. Mọi số telemetry & log dưới đây là GIẢ LẬP để demo,
 *   không phải bằng chứng thật. Thay bằng số liệu đã kiểm chứng trước khi công bố.
 */
export const BAN_EVENTS = [
  { player: 'Himass', source: 'server-ban-log (demo)', bannedAt: '2026-09-23T07:05:00Z', reason: 'Automated anti-cheat flag (demo)' },
  { player: 'TanVuu', source: 'server-ban-log (demo)', bannedAt: '2026-09-23T07:05:00Z', reason: 'Automated anti-cheat flag (demo)' }
];

export const EVIDENCE = [
  {
    id: 'EV-H-01', player: 'Himass', stage: 'Qualifier', capturedAt: '2026-09-20T12:12:00Z',
    frames: { recordedFps: 59.94, droppedFrames: 3, totalFrames: 10800 },
    recoil: { verticalDegMean: 4.8, verticalDegStd: 0.6 },
    sync: { audioVideoOffsetMs: 12, handcamToServerOffsetMs: 180 }
  },
  {
    id: 'EV-H-02', player: 'Himass', stage: 'Group Stage', capturedAt: '2026-09-22T13:41:00Z',
    frames: { recordedFps: 60.0, droppedFrames: 1, totalFrames: 14400 },
    recoil: { verticalDegMean: 5.1, verticalDegStd: 0.7 },
    sync: { audioVideoOffsetMs: 18, handcamToServerOffsetMs: 175 }
  },
  {
    id: 'EV-H-03', player: 'Himass', stage: 'Grand Final', capturedAt: '2026-09-23T07:03:30Z',
    frames: { recordedFps: 59.88, droppedFrames: 9, totalFrames: 7200 },
    recoil: { verticalDegMean: 5.3, verticalDegStd: 0.8 },
    sync: { audioVideoOffsetMs: 41, handcamToServerOffsetMs: 190 }
  },
  {
    id: 'EV-T-01', player: 'TanVuu', stage: 'Qualifier', capturedAt: '2026-09-20T14:02:00Z',
    frames: { recordedFps: 60.0, droppedFrames: 0, totalFrames: 10800 },
    recoil: { verticalDegMean: 3.9, verticalDegStd: 0.5 },
    sync: { audioVideoOffsetMs: 9, handcamToServerOffsetMs: 160 }
  },
  {
    id: 'EV-T-02', player: 'TanVuu', stage: 'Group Stage', capturedAt: '2026-09-22T11:30:00Z',
    frames: { recordedFps: 59.97, droppedFrames: 2, totalFrames: 14400 },
    recoil: { verticalDegMean: 4.2, verticalDegStd: 0.6 },
    sync: { audioVideoOffsetMs: 15, handcamToServerOffsetMs: 165 }
  },
  {
    id: 'EV-T-03', player: 'TanVuu', stage: 'Grand Final', capturedAt: '2026-09-23T07:04:10Z',
    frames: { recordedFps: 59.91, droppedFrames: 6, totalFrames: 7200 },
    recoil: { verticalDegMean: 4.5, verticalDegStd: 0.7 },
    sync: { audioVideoOffsetMs: 33, handcamToServerOffsetMs: 170 }
  }
];
