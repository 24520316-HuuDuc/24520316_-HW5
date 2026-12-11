/**
 * DỮ LIỆU MẪU (DEMO) — dùng để chạy thử giao diện.
 *
 * Bối cảnh có thật: báo Tiền Phong (tienphong.vn) đưa tin hai tuyển thủ Himass và TanVuu
 * từng nhận lệnh "global ban" từ PUBG: Battlegrounds.
 * Mốc 23/09/2026 lấy theo đề bài (slide HW1) — hãy tự đối chiếu với nguồn chính thức.
 *
 * Các số telemetry (fps, recoil, sync offset) và video bên dưới là GIÁ TRỊ GIẢ LẬP,
 * KHÔNG phải bằng chứng thật. Thay bằng clip handcam 60fps + số đo thật trước khi nộp/công bố.
 * Video placeholder: clip CC0 của MDN.
 */
const CLIP = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
const BAN_LOG = '2026-09-23T14:05:00+07:00';

export const reelsSeed = [
  {
    title: 'Himass — Handcam POV, spray kiểm soát tầm trung',
    playerTag: 'Himass',
    stage: 'Qualifier',
    videoUrl: CLIP,
    capturedAt: '2026-09-20T19:12:00+07:00',
    serverBanLogAt: BAN_LOG,
    telemetry: { fps: 59.94, verticalRecoilDeg: 4.8, syncOffsetMs: 12, frameTimeVarianceMs: 0.9 },
    sourceNote: 'DEMO — thay bằng clip thật'
  },
  {
    title: 'Himass — Handcam POV, giao tranh bo cuối',
    playerTag: 'Himass',
    stage: 'Group Stage',
    videoUrl: CLIP,
    capturedAt: '2026-09-22T20:41:00+07:00',
    serverBanLogAt: BAN_LOG,
    telemetry: { fps: 60.0, verticalRecoilDeg: 5.1, syncOffsetMs: 18, frameTimeVarianceMs: 1.1 },
    sourceNote: 'DEMO — thay bằng clip thật'
  },
  {
    title: 'Himass — Handcam POV, khoảnh khắc bị flag',
    playerTag: 'Himass',
    stage: 'Grand Final',
    videoUrl: CLIP,
    capturedAt: '2026-09-23T14:03:30+07:00',
    serverBanLogAt: BAN_LOG,
    telemetry: { fps: 59.88, verticalRecoilDeg: 5.3, syncOffsetMs: 41, frameTimeVarianceMs: 1.6 },
    sourceNote: 'DEMO — thay bằng clip thật'
  },
  {
    title: 'TanVuu — Handcam POV, tap-fire DMR',
    playerTag: 'TanVuu',
    stage: 'Qualifier',
    videoUrl: CLIP,
    capturedAt: '2026-09-20T21:02:00+07:00',
    serverBanLogAt: BAN_LOG,
    telemetry: { fps: 60.0, verticalRecoilDeg: 3.9, syncOffsetMs: 9, frameTimeVarianceMs: 0.7 },
    sourceNote: 'DEMO — thay bằng clip thật'
  },
  {
    title: 'TanVuu — Handcam POV, xử lý 1v3',
    playerTag: 'TanVuu',
    stage: 'Group Stage',
    videoUrl: CLIP,
    capturedAt: '2026-09-22T18:30:00+07:00',
    serverBanLogAt: BAN_LOG,
    telemetry: { fps: 59.97, verticalRecoilDeg: 4.2, syncOffsetMs: 15, frameTimeVarianceMs: 0.8 },
    sourceNote: 'DEMO — thay bằng clip thật'
  },
  {
    title: 'TanVuu — Handcam POV, trước thời điểm ban log',
    playerTag: 'TanVuu',
    stage: 'Grand Final',
    videoUrl: CLIP,
    capturedAt: '2026-09-23T14:04:10+07:00',
    serverBanLogAt: BAN_LOG,
    telemetry: { fps: 59.91, verticalRecoilDeg: 4.5, syncOffsetMs: 33, frameTimeVarianceMs: 1.3 },
    sourceNote: 'DEMO — thay bằng clip thật'
  }
];
