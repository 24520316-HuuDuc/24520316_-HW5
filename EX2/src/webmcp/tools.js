import { z } from 'zod';
import { compareTimeline, queryTelemetry } from '../lib/evidenceLogic.js';
import { detectInjection, sanitizeText } from '../lib/sanitize.js';

export const PLAYER = z.enum(['Himass', 'TanVuu']);
export const STAGE = z.enum(['Qualifier', 'Group Stage', 'Grand Final']);
const EVIDENCE_ID = z.string().regex(/^EV-[HT]-\d{2}$/, 'evidenceId dạng EV-H-01');

export const schemas = {
  queryEvidenceTelemetry: z
    .object({
      player: PLAYER.optional().describe('Lọc theo tuyển thủ'),
      stage: STAGE.optional().describe('Lọc theo vòng đấu'),
      evidenceId: EVIDENCE_ID.optional().describe('Lấy đúng 1 clip')
    })
    .strict(),
  compareBanTimeline: z.object({ player: PLAYER.describe('Tuyển thủ cần đối chiếu') }).strict(),
  draftCommunityAppeal: z
    .object({
      player: PLAYER,
      evidenceIds: z.array(EVIDENCE_ID).min(1).max(6).describe('Danh sách clip làm bằng chứng'),
      tone: z.enum(['formal', 'community']).default('formal'),
      summary: z.string().min(20).max(600).describe('Tóm tắt lập luận kháng nghị (20-600 ký tự)'),
      signerAlias: z.string().min(2).max(40).optional()
    })
    .strict()
};

const asJsonSchema = (schema) => z.toJSONSchema(schema, { io: 'input' });

const ok = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const fail = (code, details) => ({
  isError: true,
  content: [{ type: 'text', text: JSON.stringify({ error: code, details }, null, 2) }]
});

/**
 * Tạo 3 tool WebMCP.
 * @param {object} deps
 * @param {(draft) => void} deps.commitDraft   ghi bản nháp vào state ứng dụng (chỉ gọi sau khi người dùng đồng ý)
 * @param {(request) => Promise<boolean>} deps.askConsent  mở hộp thoại xác nhận trong trang
 */
export function createTools({ commitDraft, askConsent }) {
  return [
    {
      name: 'queryEvidenceTelemetry',
      description:
        'Read-only. Trả về chỉ số telemetry của clip handcam POV: độ ổn định fps, độ giật dọc (vertical recoil) và độ lệch đồng bộ (desync, ms).',
      inputSchema: asJsonSchema(schemas.queryEvidenceTelemetry),
      annotations: { readOnlyHint: true },
      async execute(rawInput) {
        const parsed = schemas.queryEvidenceTelemetry.safeParse(rawInput ?? {});
        if (!parsed.success) return fail('INVALID_INPUT', z.flattenError(parsed.error));
        return ok({ results: queryTelemetry(parsed.data) });
      }
    },
    {
      name: 'compareBanTimeline',
      description:
        'Read-only. So sánh mốc thời gian trong log ban của server với dấu thời gian các clip handcam 60fps (đã hiệu chỉnh lệch đồng hồ).',
      inputSchema: asJsonSchema(schemas.compareBanTimeline),
      annotations: { readOnlyHint: true },
      async execute(rawInput) {
        const parsed = schemas.compareBanTimeline.safeParse(rawInput ?? {});
        if (!parsed.success) return fail('INVALID_INPUT', z.flattenError(parsed.error));
        return ok(compareTimeline(parsed.data));
      }
    },
    {
      name: 'draftCommunityAppeal',
      description:
        'GHI DỮ LIỆU. Tạo bản nháp đơn kháng nghị cộng đồng. Input được kiểm tra bằng Zod; luôn yêu cầu người dùng xác nhận trước khi lưu.',
      inputSchema: asJsonSchema(schemas.draftCommunityAppeal),
      annotations: { readOnlyHint: false },
      async execute(rawInput, client) {
        // 1) Validate nghiêm ngặt TRƯỚC khi làm bất cứ việc gì
        const parsed = schemas.draftCommunityAppeal.safeParse(rawInput ?? {});
        if (!parsed.success) return fail('INVALID_INPUT', z.flattenError(parsed.error));

        // 2) Làm sạch + chặn prompt-injection trong trường văn bản tự do
        const summary = sanitizeText(parsed.data.summary, 600);
        const alias = parsed.data.signerAlias ? sanitizeText(parsed.data.signerAlias, 40) : undefined;
        const inj = detectInjection(`${summary} ${alias ?? ''}`);
        if (inj.suspicious) return fail('PROMPT_INJECTION_SUSPECTED', inj.hits);

        // 3) Evidence phải tồn tại và thuộc đúng tuyển thủ
        const known = new Set(queryTelemetry({ player: parsed.data.player }).map((e) => e.id));
        const unknown = parsed.data.evidenceIds.filter((id) => !known.has(id));
        if (unknown.length) return fail('UNKNOWN_EVIDENCE', unknown);

        const draft = {
          id: crypto.randomUUID(),
          ...parsed.data,
          summary,
          signerAlias: alias,
          createdAt: new Date().toISOString(),
          createdBy: client?.isHuman ? 'human' : 'agent'
        };

        // 4) Human-in-the-loop: KHÔNG commit nếu người dùng chưa đồng ý
        const approve = () => askConsent({ title: 'Agent muốn tạo bản nháp kháng nghị', draft });
        const approved =
          client && typeof client.requestUserInteraction === 'function'
            ? await client.requestUserInteraction(approve)
            : false; // không có kênh hỏi người dùng -> từ chối an toàn
        if (!approved) return fail('USER_DECLINED', 'Người dùng không xác nhận. Không có thay đổi nào được lưu.');

        commitDraft(draft);
        return ok({ saved: true, draftId: draft.id });
      }
    }
  ];
}
