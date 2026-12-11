# 24520316_HW5 — UIT // S3T Lab 5 · Take-home Capstone

| Bài | Nội dung | Thư mục | Công nghệ |
|---|---|---|---|
| **EX1** | #JusticeForHimassTanVuu Telemetry Reels Platform | `EX1/` (`server/` + `client/`) | React 19, Vite 6, Express 5, Mongoose 8 |
| **EX2** | Agentic WebMCP Evidence & Chat Copilot | `EX2/` | React 19, Vite 6, Zod 4, W3C WebMCP |
| **EX3** | Multi-Room Real-Time Chat & Production Deploy | `EX3/` (`server/` + `client/`) | React 19, Firebase v11 modular, Express 5, MongoDB Change Streams, Pusher |

Mỗi bài có `README.md` riêng với bảng đối chiếu từng yêu cầu của đề → file code tương ứng.

## Trạng thái kiểm tra (đã chạy trước khi nộp)

| Hạng mục | Kết quả |
|---|---|
| EX1 client `vite build` | ✅ |
| EX1 server: syntax, health check, 400 khi id sai | ✅ (test DB đầy đủ `npm test` cần chạy trên máy bạn) |
| EX2 `npm test` (10 test: Zod, consent, injection) + build + chạy thử consent dialog | ✅ 10/10 |
| EX3 server `npm test` (6 test: 401 guard, kênh Pusher) | ✅ 6/6 |
| EX3 client `vite build` | ✅ (chạy thật cần khoá Firebase/Pusher của bạn) |

## Yêu cầu chung

- Node.js ≥ 20 (khuyên dùng 22 LTS): https://nodejs.org
- Mỗi thư mục có `package.json` → chạy `npm install` trước. `node_modules/` không nằm trong file nén.
- Không commit file `.env`. Chỉ commit `.env.example`.

## Dữ liệu vụ việc

Bối cảnh lệnh "global ban" PUBG của Himass và TanVuu có báo chí đưa tin (Tiền Phong). Mốc **23/09/2026** lấy theo đề. Các số telemetry, ban log và clip trong EX1/EX2 là **dữ liệu mẫu (DEMO)**, được ghi nhãn rõ trong code và giao diện. Hãy thay bằng dữ liệu thật đã kiểm chứng trước khi trình bày như bằng chứng.
