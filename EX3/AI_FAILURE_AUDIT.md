# AI_FAILURE_AUDIT.md — Nhật ký lỗi / "ảo giác" của AI

MSSV: 24520316 · Homework 3 (mục này chiếm 15% điểm)

Ghi lại mọi chỗ trợ lý AI (Claude) sinh ra code/thông tin **sai, lỗi thời hoặc chưa kiểm chứng**, cách phát hiện và cách sửa.
Phần A là các lỗi **có thật** xảy ra trong lúc làm HW5. Phần B là các điểm AI hay bịa, đã được kiểm tra chủ động. Phần C để bạn tự ghi thêm khi deploy và chạy thật.

> Gợi ý: giảng viên thường đánh giá cao nhật ký **thật và cụ thể** (có lệnh, thông báo lỗi, commit sửa). Hãy bổ sung phần C bằng trải nghiệm của chính bạn.

## A. Lỗi thật đã gặp và đã sửa

| # | Ngày | Bài | AI đã viết / khẳng định | Thực tế (cách phát hiện) | Cách sửa | Mức độ |
|---|---|---|---|---|---|---|
| A1 | 10/12/2026 | EX1, EX2, EX3 | Script `"test": "node --test test/"` | Node 22 coi `test/` là module, báo `Cannot find module …/test` (chạy `npm test` thấy fail) | Đổi thành `"node --test"` (tự tìm `test/**/*.test.js`) | Thấp |
| A2 | 10/12/2026 | EX1 | `useMeasuredFps` khởi tạo `lastPresented = 0` | `presentedFrames` là bộ đếm cộng dồn từ lúc video chạy → giây đầu cộng cả nghìn frame, HUD hiện fps ảo (phát hiện khi đọc lại code) | Khởi tạo `null`, frame đầu chỉ ghi mốc | Trung bình (sai số liệu hiển thị) |
| A3 | 10/12/2026 | EX2 | `robots.txt` có `Disallow: /assets/` | Chặn crawler tải JS/CSS → trang không render được cho bot, trái hướng dẫn của Google Search Central | Bỏ dòng đó | Thấp |
| A4 | 10/12/2026 | EX1 | Định chạy integration test bằng `mongodb-memory-server` trong sandbox | Sandbox chặn tải binary MongoDB (HTTP 403) → **test DB chưa được chạy thật** | Giữ test; bạn phải tự chạy `npm test` trên máy có Internet | Trung bình (chưa kiểm chứng) |

## B. Các điểm AI dễ "bịa" — đã kiểm tra chủ động

| # | Chủ đề | Rủi ro ảo giác | Đã làm gì |
|---|---|---|---|
| B1 | Firebase | AI hay viết API namespaced v8 (`firebase.auth().signInWithPopup`) | Dùng Modular SDK: `getAuth`, `signInWithPopup(auth, provider)`, `onAuthStateChanged` |
| B2 | Express 5 | Ví dụ cũ dùng `app.get('*')`, cú pháp này lỗi trong Express 5 (path-to-regexp v8) | Dùng middleware 404 không path `app.use((req,res)=>…)` |
| B3 | Express 5 | AI hay bọc `try/catch` + `next(err)` hoặc dùng `express-async-errors` | Express 5 tự chuyển lỗi của async handler tới error middleware |
| B4 | WebMCP (EX2) | Spec còn là bản nháp; AI có thể bịa tên hàm/tham số | Guard `'modelContext' in navigator`, hỗ trợ cả `unregisterTool(name)` lẫn `handle.unregister()`; **cần đối chiếu với Code Contract Slide 31** |
| B5 | Change Streams | AI có thể quên rằng change stream cần replica set | README ghi rõ: dùng MongoDB Atlas (M0 có replica set); MongoDB local đơn lẻ sẽ báo lỗi |
| B6 | Pusher | Ví dụ cũ dùng `authEndpoint` + `auth.headers` | Dùng `channelAuthorization.customHandler` (pusher-js v8) để gắn Firebase token mới mỗi lần |
| B7 | Dữ liệu vụ việc | AI có thể bịa số liệu/clip "bằng chứng" | Mọi telemetry ghi rõ **DEMO**; chỉ dẫn nguồn báo chí cho bối cảnh lệnh ban; mốc 23/09/2026 lấy theo đề |

## C. Nhật ký của bạn (điền khi deploy / chạy thật)

| # | Ngày | Bài | Prompt / AI đã nói gì | Thực tế & bằng chứng (log, ảnh, link commit) | Cách sửa |
|---|---|---|---|---|---|
| C1 | | | | | |
| C2 | | | | | |
| C3 | | | | | |

## Tổng kết

- Tổng số lỗi ghi nhận: A = 4, B = 7 (phòng ngừa), C = …
- Bài học: luôn chạy test/build thật thay vì tin code AI; với API mới (WebMCP), đọc spec gốc; với dữ liệu thực tế, không dùng số liệu AI tự sinh làm bằng chứng.
