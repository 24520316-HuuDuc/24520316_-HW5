# EX1 — #JusticeForHimassTanVuu Telemetry Reels Platform

MSSV: 24520316 · Homework 1 (Take-home Capstone, 20%)

Kho lưu trữ clip handcam POV 60fps dạng **reels dọc**, có **HUD telemetry recoil** và nút **ký kháng nghị idempotent** (atomic `$inc`).

## Cấu trúc

```
EX1/
├── server/                 Express 5 + Mongoose 8
│   ├── src/app.js          createApp() — middleware, router, error handler
│   ├── src/index.js        kết nối MongoDB, syncIndexes, listen
│   ├── src/models/Reel.js
│   ├── src/models/AppealSignature.js   unique index { reelId, voterHash }
│   ├── src/routes/reels.js GET list/filter, GET by id, PATCH /:id/endorse
│   ├── src/data/reels.seed.js          dữ liệu mẫu (DEMO)
│   ├── src/seed.js
│   └── test/endorse.test.js            test 200 / 409 / 20 request song song
└── client/                 React 19 + Vite 6
    └── src/
        ├── App.jsx                     state bộ lọc + dữ liệu dẫn xuất bằng useMemo
        ├── hooks/useReels.js           fetch + AbortController
        ├── hooks/useAutoplay.js        IntersectionObserver + video.play().catch()
        ├── hooks/useMeasuredFps.js     đo fps thực bằng requestVideoFrameCallback
        └── components/                 FilterBar, Marquee, ReelsFeed, ReelCard, TelemetryHUD
```

## Chạy local

Yêu cầu: Node.js ≥ 20, một MongoDB (Atlas free tier hoặc cài local).

```bash
# 1) Backend
cd server
cp .env.example .env        # Windows: copy .env.example .env  -> rồi điền MONGODB_URI
npm install
npm run seed                # nạp 6 reel mẫu
npm run dev                 # http://localhost:4000/api/health

# 2) Frontend (terminal khác)
cd client
npm install
npm run dev                 # http://localhost:5173
```

Nếu backend chưa chạy, frontend tự chuyển sang **chế độ DEMO** (dữ liệu local, nút ký bị khoá) để vẫn xem được giao diện.

Test backend: `cd server && npm test` (lần đầu tự tải MongoDB in-memory, cần Internet).

## Đối chiếu yêu cầu đề

| Yêu cầu | Cách làm | File |
|---|---|---|
| Vertical Reels Feed 100dvh scroll-snap | `.feed { height:100dvh; scroll-snap-type:y mandatory }`, mỗi `.reel` cao 100dvh, `scroll-snap-stop: always` | `styles.css` |
| IntersectionObserver 60fps playback, guarded `video.play().catch()` | Phát khi ≥ 60% hiển thị, pause khi rời; `.catch()` bắt lỗi autoplay → hiện nút "Chạm để phát"; bỏ qua `AbortError` | `hooks/useAutoplay.js` |
| Recoil Telemetry HUD (fps, verticalRecoilDeg, syncOffsetMs) | HUD overlay, màu theo ngưỡng, thêm fps đo thực tế + Δ so với ban log | `TelemetryHUD.jsx`, `useMeasuredFps.js` |
| Pure CSS @keyframes marquee | `@keyframes marquee`, nội dung nhân đôi, bản sao `aria-hidden`, dừng khi `prefers-reduced-motion` | `Marquee.jsx`, `styles.css` |
| Zero-Effect Derived Filtering + AbortController | Danh sách lọc tính bằng `useMemo` trong render (không `useEffect`+`setState`); mỗi lần đổi bộ lọc huỷ request cũ bằng `AbortController` | `App.jsx`, `useReels.js` |
| WCAG 2.2 AA, `<button>`, `aria-pressed`, key `_id` | Chip lọc & nút ký đều là `<button aria-pressed>`, vùng chạm ≥ 44px, focus-visible, `role="feed"`, `aria-live` | các component |
| Mongoose 8 AppealSignature + compound unique index | `index({ reelId:1, voterHash:1 }, { unique:true })` | `models/AppealSignature.js` |
| Express 5 PATCH `/api/v2/reels/:id/endorse`, atomic `$inc`, 409 khi E11000 | Insert chữ ký trước → trùng thì `err.code === 11000` → 409; thành công mới `$inc` | `routes/reels.js` |
| Grounded esports case data | Mốc ban log 23/09/2026 theo đề; bối cảnh lệnh "global ban" PUBG có báo chí đưa tin (Tiền Phong). Telemetry/clip hiện là **dữ liệu mẫu** | `data/reels.seed.js` |

## Vì sao endorse là idempotent

1. `voterId` (UUID ẩn danh lưu localStorage) được băm SHA-256 kèm salt → `voterHash`; server không lưu ID thô.
2. `AppealSignature.create({ reelId, voterHash })`. Unique index do MongoDB kiểm tra nguyên tử, nên 20 request song song chỉ 1 cái chèn được; 19 cái còn lại nhận E11000 → **HTTP 409** kèm số đếm hiện tại.
3. Chỉ request chèn thành công mới chạy `findByIdAndUpdate({ $inc: { endorsements: 1 } })` — atomic, không đọc-sửa-ghi.

Giới hạn đã biết: nếu server sập đúng giữa bước 2 và 3, có 1 chữ ký không được cộng. Có thể bọc 2 bước trong transaction (`session.withTransaction`) khi dùng replica set/Atlas, hoặc đếm lại bằng `AppealSignature.countDocuments`.

## API

| Method | Path | Mô tả |
|---|---|---|
| GET | `/api/health` | health check |
| GET | `/api/v2/reels?player=Himass&stage=Grand%20Final` | danh sách (lọc tuỳ chọn) |
| GET | `/api/v2/reels/:id` | chi tiết |
| PATCH | `/api/v2/reels/:id/endorse` body `{ "voterId": "..." }` | 200 `{ok, endorsements}` · 409 `ALREADY_ENDORSED` · 400 · 404 |

## Lưu ý dữ liệu

Video trong seed là clip CC0 placeholder của MDN; số telemetry là **giả lập**. Trước khi demo, thay bằng clip handcam 60fps và số đo thật (sửa `server/src/data/reels.seed.js` rồi `npm run seed`).
