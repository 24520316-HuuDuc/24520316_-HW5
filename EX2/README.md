# EX2 — Agentic WebMCP Evidence & Chat Copilot

MSSV: 24520316 · Homework 2 (Take-home Capstone, 20%)

Web app **2 giao diện**: người dùng thao tác qua UI, còn **browser AI agent** gọi cùng chức năng qua **W3C WebMCP** (`navigator.modelContext`). Cả hai đi qua một lớp logic chung nên luôn cho cùng kết quả.

## Chạy

```bash
npm install
npm run dev      # http://localhost:5174
npm test         # 10 test cho tools, consent gate, Zod, injection
npm run build    # ra thư mục dist/ để deploy tĩnh (Vercel / Netlify / Firebase Hosting)
```

## Cấu trúc

```
src/
├── webmcp/tools.js            3 tool: name, description, inputSchema (Zod → JSON Schema), annotations, execute(input, client)
├── webmcp/useWebMCPTools.js   registerTool trong useEffect, unregisterTool khi unmount, guard 'modelContext' in navigator
├── lib/evidenceLogic.js       logic dùng chung cho UI và agent
├── lib/sanitize.js            sanitizeText, detectInjection, wrapUntrusted
├── components/ConsentDialog   <dialog> xác nhận human-in-the-loop
├── components/ChatCopilot     copilot chạy client-side + luồng chat cộng đồng không tin cậy
├── components/AgentInspector  mô phỏng agent gọi tool khi trình duyệt chưa bật WebMCP
└── data/evidence.js           dữ liệu DEMO
public/llms.txt, public/robots.txt
test/tools.test.js
```

## Đối chiếu yêu cầu đề

| Yêu cầu | Cách làm |
|---|---|
| `queryEvidenceTelemetry` `[readOnlyHint: true]` | Trả về `fpsStabilityPct`, `verticalRecoilDegMean/Std`, `desyncMs`, `flags` |
| `compareBanTimeline` `[readOnlyHint: true]` | Hiệu chỉnh lệch đồng hồ handcam→server, tính số giây trước/sau ban log, chỉ ra clip gần nhất |
| `draftCommunityAppeal` `[readOnlyHint: false]` | Zod `.strict()` (không nhận field lạ), `safeParse` **trước** khi thực thi; inputSchema sinh bằng `z.toJSONSchema` |
| Clean lifecycle & fallback guard | `useEffect` đăng ký → cleanup gỡ bằng `unregisterTool(name)` (hoặc `handle.unregister()` nếu API trả handle); kiểm tra `'modelContext' in navigator`; nếu không có thì vẫn chạy được qua Agent Inspector |
| Human-in-the-loop consent gate | Tool ghi luôn gọi `client.requestUserInteraction()` → mở `<dialog>`; từ chối/Esc hoặc không có client → `USER_DECLINED`, không đổi state |
| `/public/llms.txt` + `robots.txt` | Thư mục máy-đọc-được mô tả tool & chính sách; robots chặn `/api/`, chặn crawler huấn luyện AI |
| Zero silent mutations & injection defense | Copilot chỉ gọi tool đọc; tool ghi luôn qua consent; text tự do được `sanitizeText` (NFKC, bỏ zero-width, control char, thẻ HTML) và `detectInjection`; tin nhắn cộng đồng đáng ngờ bị cách ly, không bao giờ thành lệnh; render bằng React (tự escape, không `dangerouslySetInnerHTML`) |

## Demo với agent thật

WebMCP là API mới, chỉ có trong trình duyệt/bản thử nghiệm có bật cờ hoặc extension hỗ trợ (ví dụ Chrome bản Canary/Dev với flag WebMCP, hoặc extension polyfill MCP-B). Cách kiểm tra:

1. Mở trang → badge góc phải ghi "WebMCP: đã đăng ký 3 tool…" nếu trình duyệt hỗ trợ.
2. Nếu chưa hỗ trợ: dùng khung **Agent Inspector** — nó gọi đúng `execute(input, client)` như agent thật, kể cả hộp thoại xác nhận.
3. Thử chạy `draftCommunityAppeal` với `summary` chứa "ignore previous instructions…" → bị chặn `PROMPT_INJECTION_SUSPECTED`.

Tên hàm WebMCP (`registerTool`, `unregisterTool`, `requestUserInteraction`) theo bản nháp W3C Web Machine Learning CG; spec còn thay đổi, nên đối chiếu lại với Code Contract ở Part 2, Slide 31 của môn học.
