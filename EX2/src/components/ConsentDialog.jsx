import { useEffect, useRef } from 'react';

/** Cổng xác nhận human-in-the-loop. Dùng <dialog> gốc: tự bẫy focus, Esc = từ chối. */
export default function ConsentDialog({ request, onClose }) {
  const ref = useRef(null);

  useEffect(() => {
    const dlg = ref.current;
    if (!dlg) return;
    if (request && !dlg.open) dlg.showModal();
    if (!request && dlg.open) dlg.close();
  }, [request]);

  const d = request?.draft;
  return (
    <dialog
      ref={ref}
      className="consent"
      aria-labelledby="consent-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose(false);
      }}
    >
      {d && (
        <form method="dialog" onSubmit={(e) => e.preventDefault()}>
          <h2 id="consent-title">{request.title}</h2>
          <p>Kiểm tra nội dung dưới đây. Không có gì được lưu cho tới khi bạn bấm <strong>Đồng ý lưu</strong>.</p>
          <dl className="kv">
            <dt>Người tạo</dt><dd>{d.createdBy === 'agent' ? 'AI agent' : 'Bạn'}</dd>
            <dt>Tuyển thủ</dt><dd>{d.player}</dd>
            <dt>Bằng chứng</dt><dd>{d.evidenceIds.join(', ')}</dd>
            <dt>Giọng văn</dt><dd>{d.tone}</dd>
            <dt>Ký tên</dt><dd>{d.signerAlias || '—'}</dd>
          </dl>
          {/* Hiển thị dạng text thuần — React tự escape, không dùng dangerouslySetInnerHTML */}
          <blockquote className="quote">{d.summary}</blockquote>
          <div className="row">
            <button type="button" className="btn btn--ghost" onClick={() => onClose(false)}>Từ chối</button>
            <button type="button" className="btn" onClick={() => onClose(true)} autoFocus>Đồng ý lưu</button>
          </div>
        </form>
      )}
    </dialog>
  );
}
