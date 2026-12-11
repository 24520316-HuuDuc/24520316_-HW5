# EX3 — Multi-Room Real-Time Chat & Production Deploy

MSSV: 24520316 · Homework 3 (Final Capstone, 20%)

Hai phòng chat realtime: **Community Appeal Hub** (#JusticeForHimassTanVuu, xác minh bằng chứng) và **Hẹn Hò Nhưng Không Yêu** (phòng chiến thuật Khiêm & Hương Giang).

```
Trình duyệt ──Google OAuth (Firebase v11 modular)──► ID token
   │  POST /api/rooms/:id/messages (Bearer token)
   ▼
Express 5 ── verifyFirebaseToken (401 nếu sai) ──► MongoDB Atlas (insert)
                                                      │ Change Stream ($match insert + 2 phòng)
                                                      ▼
                                              pusher.trigger('private-room-<id>')
   ▲                                                  │
   └──────── 1 WebSocket Pusher duy nhất ◄────────────┘  (kênh private, auth qua /api/pusher/auth)
```

## Đối chiếu yêu cầu đề

| Yêu cầu | Cách làm | File |
|---|---|---|
| Dual Rooms | `appeal-hub`, `hen-ho-nhung-khong-yeu`; schema `enum` chặn phòng lạ | `server/src/rooms.js`, `models/Message.js` |
| Scoped Change Streams | `Message.watch([{ $match: { operationType:'insert', 'fullDocument.roomId': { $in: ROOM_IDS } } }])`, resume token + tự kết nối lại | `server/src/realtime/changeStream.js` |
| Leak-free Pusher hook, đúng 1 WebSocket qua 20+ tin | Singleton `getPusher()`; đổi phòng chỉ `unbind(event, handler)` + `unsubscribe`; khử trùng tin theo `_id`/`clientId`; trạng thái + `socket_id` hiện ở cuối drawer để chứng minh | `client/src/lib/pusher.js`, `hooks/useRoomMessages.js` |
| Firebase v10+ Guard | Client: `getAuth`, `signInWithPopup(GoogleAuthProvider)`. Server: `firebase-admin` `verifyIdToken(token, true)` → **401** khi thiếu/sai/hết hạn/bị thu hồi | `client/src/lib/firebase.js`, `server/src/middleware/verifyFirebaseToken.js` |
| Zero hardcoded secrets | `.env.example` cho server & client; `.env*` nằm trong `.gitignore`; server từ chối khởi động khi thiếu biến | `.gitignore`, `server/src/index.js` |
| Adaptive drawer @container 600px | `container-type: inline-size` trên `.shell`; `@container shell (min-width: 600px)`; nút ☰ có `aria-expanded` + `aria-controls`; drawer `inert` khi đóng; Esc để đóng | `ChatShell.jsx`, `styles.css` |
| WCAG 2.2 AA | Vùng chạm ≥ 44×44px; bong bóng: trắng/#1d4ed8 = 6.7:1, #f1f5f9/#1f2a44 = 12.9:1; `role="log"` + `aria-live`; focus-visible; `prefers-reduced-motion` | `styles.css` |
| AI_FAILURE_AUDIT.md | Có sẵn mục A (lỗi thật), B (phòng ngừa), C (bạn tự điền) | `AI_FAILURE_AUDIT.md` |

Test: `cd server && npm test` → 6 test cho guard 401, kênh Pusher, phòng không tồn tại (không cần DB thật).

---

## Hướng dẫn từng bước (cần tài khoản của bạn)

### Bước 1 — MongoDB Atlas (miễn phí)
1. Vào https://cloud.mongodb.com → tạo tài khoản → **Create** cluster **M0 Free**, chọn region Singapore.
2. **Database Access** → Add user (username/password, quyền *Read and write to any database*).
3. **Network Access** → Add IP → `0.0.0.0/0` (để Render kết nối được).
4. **Connect** → Drivers → copy chuỗi `mongodb+srv://…`, thay `<password>`, thêm tên DB `hw3_chat` sau `.net/`.

### Bước 2 — Firebase (Google login)
1. https://console.firebase.google.com → **Add project**.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable**.
3. **Project settings → General → Your apps → Web (</>)** → đăng ký app → copy `apiKey`, `authDomain`, `projectId`, `appId` vào `client/.env.local`.
4. **Project settings → Service accounts → Generate new private key** → mở file JSON, chép `project_id`, `client_email`, `private_key` vào `server/.env`. **Không commit file JSON này**.
5. Sau khi deploy frontend: **Authentication → Settings → Authorized domains** → thêm domain Vercel (vd `hw3-chat.vercel.app`).

### Bước 3 — Pusher Channels
1. https://dashboard.pusher.com → Create app (Channels), cluster `ap1`.
2. **App Keys**: `app_id`, `key`, `secret`, `cluster` → `server/.env`; chỉ `key` + `cluster` → `client/.env.local`.
3. **App Settings** → để **Client events** ở trạng thái tắt (mặc định) để client không tự phát sự kiện được.

### Bước 4 — Chạy local
```bash
cd server && cp .env.example .env     # điền giá trị
npm install && npm run dev            # :4000
cd ../client && cp .env.example .env.local
npm install && npm run dev            # http://localhost:5175
```
Mở 2 trình duyệt (1 thường + 1 ẩn danh), đăng nhập 2 tài khoản Google, nhắn thử → tin hiện realtime ở cả hai.

**Kiểm tra "1 WebSocket"**: DevTools → Network → lọc **WS** → gửi 20+ tin và đổi phòng qua lại → chỉ có **1** dòng `ws-ap1.pusher.com`. Chụp màn hình làm minh chứng.

### Bước 5 — Đẩy code lên GitHub
```bash
cd 24520316_HW5
git init && git add . && git status    # KIỂM TRA không có .env nào trong danh sách
git commit -m "HW5: EX1 EX2 EX3"
git branch -M main
git remote add origin https://github.com/<username>/24520316_HW5.git
git push -u origin main
```
Nếu lỡ commit `.env`: đổi ngay toàn bộ secret (Atlas password, Pusher secret, Firebase key) rồi xoá khỏi lịch sử — đề trừ 20 điểm nếu lộ.

### Bước 6 — Deploy backend lên Render
1. https://render.com → đăng nhập bằng GitHub → **New → Blueprint** → chọn repo → Render đọc `EX3/render.yaml`.
2. Điền các biến (copy từ `server/.env`). `FIREBASE_PRIVATE_KEY` dán nguyên chuỗi có `\n`. `CORS_ORIGIN` = URL Vercel ở bước 7 (cập nhật lại sau).
3. Deploy xong mở `https://<tên>.onrender.com/api/health` → `{"ok":true}`.
   (Gói free ngủ sau 15 phút không dùng, lần đầu mở mất ~30–50 giây.)

### Bước 7 — Deploy frontend lên Vercel
1. https://vercel.com → **Add New → Project** → chọn repo → **Root Directory = `EX3/client`**.
2. Environment Variables: các biến trong `.env.local`, và `VITE_API_BASE=https://<tên>.onrender.com`.
3. Deploy → lấy URL → quay lại Render sửa `CORS_ORIGIN`, và thêm domain vào Firebase Authorized domains.

### Bước 8 — Lighthouse ≥ 95
Chrome → mở URL đã deploy (đã đăng nhập) → DevTools → **Lighthouse** → chọn *Accessibility*, *Mobile* → Analyze. Chụp màn hình điểm. Nếu < 95, mục bị trừ sẽ được liệt kê kèm phần tử cụ thể.

### Bước 9 — Nộp
- Deployed URL (Vercel) + Repo URL + ảnh chụp WS & Lighthouse.
- Code Contract reference → Part 2, Slide 32 (đối chiếu tên endpoint/biến với slide của môn).
- Bổ sung mục C trong `AI_FAILURE_AUDIT.md`.
