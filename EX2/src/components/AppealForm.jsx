import { useState } from 'react';
import { useToolCall } from './useToolCall.js';
import { EVIDENCE } from '../data/evidence.js';

const EMPTY = { player: 'Himass', evidenceIds: [], tone: 'formal', summary: '', signerAlias: '' };

export default function AppealForm({ tool, prefill, drafts }) {
  // Khi chat copilot gợi ý bản nháp, "key" thay đổi -> form khởi tạo lại từ prefill (không cần useEffect đồng bộ)
  return <AppealFormInner key={prefill?.nonce ?? 'empty'} tool={tool} initial={prefill ?? EMPTY} drafts={drafts} />;
}

function AppealFormInner({ tool, initial, drafts }) {
  const [form, setForm] = useState({ ...EMPTY, ...initial });
  const [state, run] = useToolCall(tool);
  const evidenceForPlayer = EVIDENCE.filter((e) => e.player === form.player);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const toggleEvidence = (id) =>
    setForm((f) => ({
      ...f,
      evidenceIds: f.evidenceIds.includes(id) ? f.evidenceIds.filter((x) => x !== id) : [...f.evidenceIds, id]
    }));

  async function onSubmit(e) {
    e.preventDefault();
    const input = { ...form };
    if (!input.signerAlias) delete input.signerAlias;
    const res = await run(input);
    if (res.status === 'done') setForm(EMPTY);
  }

  const fieldErrors = state.error?.details?.fieldErrors ?? {};

  return (
    <section className="card" aria-labelledby="ap-h">
      <h2 id="ap-h">Soạn đơn kháng nghị <code>draftCommunityAppeal</code></h2>
      <form onSubmit={onSubmit} noValidate>
        <label className="field">
          Tuyển thủ
          <select value={form.player} onChange={(e) => setForm((f) => ({ ...f, player: e.target.value, evidenceIds: [] }))}>
            <option>Himass</option>
            <option>TanVuu</option>
          </select>
        </label>

        <fieldset className="field">
          <legend>Bằng chứng (chọn 1–6)</legend>
          <div className="row">
            {evidenceForPlayer.map((ev) => (
              <button
                key={ev.id}
                type="button"
                className="chip"
                aria-pressed={form.evidenceIds.includes(ev.id)}
                onClick={() => toggleEvidence(ev.id)}
              >
                {ev.id} · {ev.stage}
              </button>
            ))}
          </div>
          {fieldErrors.evidenceIds && <p className="error">{fieldErrors.evidenceIds.join(' ')}</p>}
        </fieldset>

        <label className="field">
          Giọng văn
          <select value={form.tone} onChange={set('tone')}>
            <option value="formal">Trang trọng</option>
            <option value="community">Cộng đồng</option>
          </select>
        </label>

        <label className="field">
          Tóm tắt lập luận (20–600 ký tự)
          <textarea
            rows={4}
            maxLength={600}
            value={form.summary}
            onChange={set('summary')}
            aria-invalid={Boolean(fieldErrors.summary)}
            aria-describedby="sum-count"
          />
          <span id="sum-count" className="hint">{form.summary.length}/600</span>
          {fieldErrors.summary && <p className="error">{fieldErrors.summary.join(' ')}</p>}
        </label>

        <label className="field">
          Ký tên (tuỳ chọn)
          <input value={form.signerAlias} onChange={set('signerAlias')} maxLength={40} autoComplete="nickname" />
        </label>

        <button className="btn" type="submit" disabled={state.status === 'loading'}>
          Xem lại &amp; lưu bản nháp
        </button>
        <p role="status" aria-live="polite" className={state.error ? 'error' : 'hint'}>
          {state.status === 'done' && 'Đã lưu bản nháp.'}
          {state.error && `Không lưu: ${state.error.error}`}
        </p>
      </form>

      <h3>Bản nháp đã lưu ({drafts.length})</h3>
      <ul className="drafts">
        {drafts.map((d) => (
          <li key={d.id}>
            <strong>{d.player}</strong> · {d.evidenceIds.join(', ')} · {d.createdBy === 'agent' ? '🤖 agent' : '🙋 bạn'}
            <p>{d.summary}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
