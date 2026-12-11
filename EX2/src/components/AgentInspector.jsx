import { useState } from 'react';

/**
 * Mô phỏng một browser AI agent gọi tool qua đúng hợp đồng WebMCP: execute(input, client).
 * Dùng để demo/chấm khi trình duyệt chưa bật WebMCP. client.requestUserInteraction mở
 * hộp thoại xác nhận trong trang — giống hành vi trình duyệt thật.
 */
const agentClient = {
  isHuman: false,
  requestUserInteraction: (cb) => cb()
};

const SAMPLES = {
  queryEvidenceTelemetry: { player: 'TanVuu' },
  compareBanTimeline: { player: 'Himass' },
  draftCommunityAppeal: {
    player: 'Himass',
    evidenceIds: ['EV-H-02', 'EV-H-03'],
    tone: 'formal',
    summary: 'Clip handcam 60fps cho thấy độ giật dọc ổn định 5.1–5.3°, không có dấu hiệu bất thường trước ban log.'
  }
};

export default function AgentInspector({ tools }) {
  const [name, setName] = useState(tools[0].name);
  const [raw, setRaw] = useState(JSON.stringify(SAMPLES[tools[0].name], null, 2));
  const [output, setOutput] = useState('');
  const tool = tools.find((t) => t.name === name);

  function pick(n) {
    setName(n);
    setRaw(JSON.stringify(SAMPLES[n], null, 2));
    setOutput('');
  }

  async function onRun(e) {
    e.preventDefault();
    let input;
    try {
      input = JSON.parse(raw);
    } catch {
      setOutput('JSON không hợp lệ');
      return;
    }
    const res = await tool.execute(input, agentClient);
    setOutput(`${res.isError ? '❌ isError' : '✅ ok'}\n${res.content[0].text}`);
  }

  return (
    <section className="card card--wide" aria-labelledby="ai-h">
      <h2 id="ai-h">Agent Inspector (mô phỏng AI agent)</h2>
      <div role="tablist" aria-label="Tool" className="row">
        {tools.map((t) => (
          <button key={t.name} role="tab" type="button" className="chip" aria-selected={t.name === name} onClick={() => pick(t.name)}>
            {t.name} {t.annotations.readOnlyHint ? '· read-only' : '· WRITE'}
          </button>
        ))}
      </div>
      <p className="hint">{tool.description}</p>
      <details>
        <summary>inputSchema (JSON Schema sinh từ Zod)</summary>
        <pre>{JSON.stringify(tool.inputSchema, null, 2)}</pre>
      </details>
      <form onSubmit={onRun}>
        <label className="field">
          Input JSON
          <textarea rows={7} value={raw} onChange={(e) => setRaw(e.target.value)} spellCheck={false} className="mono" />
        </label>
        <button className="btn" type="submit">Chạy như agent</button>
      </form>
      <pre className="output" aria-live="polite">{output}</pre>
    </section>
  );
}
