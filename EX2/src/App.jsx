import { useCallback, useState } from 'react';
import { useWebMCPTools } from './webmcp/useWebMCPTools.js';
import ConsentDialog from './components/ConsentDialog.jsx';
import EvidencePanel from './components/EvidencePanel.jsx';
import TimelinePanel from './components/TimelinePanel.jsx';
import AppealForm from './components/AppealForm.jsx';
import ChatCopilot from './components/ChatCopilot.jsx';
import AgentInspector from './components/AgentInspector.jsx';

export default function App() {
  const [drafts, setDrafts] = useState([]);
  const [consent, setConsent] = useState(null); // { title, draft, resolve }
  const [prefill, setPrefill] = useState(null);

  const commitDraft = useCallback((draft) => setDrafts((d) => [draft, ...d]), []);
  const askConsent = useCallback(
    (request) => new Promise((resolve) => setConsent({ ...request, resolve })),
    []
  );

  const { tools, support } = useWebMCPTools({ commitDraft, askConsent });
  const toolByName = Object.fromEntries(tools.map((t) => [t.name, t]));

  function closeConsent(approved) {
    consent?.resolve(approved);
    setConsent(null);
  }

  return (
    <>
      <a className="skip" href="#main">Bỏ qua tới nội dung chính</a>
      <header className="site-header">
        <div>
          <p className="eyebrow">HW2 · Dual-interface (Human + Browser AI Agent)</p>
          <h1>Agentic WebMCP Evidence &amp; Chat Copilot</h1>
        </div>
        <p className="badge" role="status">
          {support.native
            ? `WebMCP: đã đăng ký ${support.registered.length} tool với trình duyệt`
            : 'WebMCP: trình duyệt chưa hỗ trợ — dùng Agent Inspector bên dưới'}
        </p>
      </header>

      <main id="main" className="grid">
        <EvidencePanel tool={toolByName.queryEvidenceTelemetry} />
        <TimelinePanel tool={toolByName.compareBanTimeline} />
        <ChatCopilot tools={toolByName} onPrefillAppeal={setPrefill} />
        <AppealForm tool={toolByName.draftCommunityAppeal} prefill={prefill} drafts={drafts} />
        <AgentInspector tools={tools} />
      </main>

      <footer className="site-footer">
        <p>
          Dữ liệu trong trang là <strong>DEMO</strong>. Agent đọc hướng dẫn máy tại <a href="/llms.txt">/llms.txt</a>.
        </p>
      </footer>

      <ConsentDialog request={consent} onClose={closeConsent} />
    </>
  );
}
