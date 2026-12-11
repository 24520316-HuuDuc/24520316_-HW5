import { useEffect, useRef } from 'react';

export default function MessageList({ messages, status, error, meUid }) {
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages.length]);

  return (
    <div className="messages" role="log" aria-live="polite" aria-relevant="additions" aria-label="Tin nhắn" tabIndex={0}>
      {status === 'loading' && <p className="muted center-text">Đang tải lịch sử…</p>}
      {status === 'error' && <p className="error center-text">Không tải được tin nhắn: {error}</p>}
      {status === 'ready' && messages.length === 0 && <p className="muted center-text">Chưa có tin nào. Mở lời đi!</p>}
      <ol className="bubbles">
        {messages.map((m) => {
          const mine = m.author?.uid === meUid;
          return (
            <li key={m._id} className={`bubble ${mine ? 'bubble--me' : 'bubble--them'}`} data-pending={m.pending || undefined}>
              {!mine && <span className="bubble__author">{m.author?.name}</span>}
              {/* Text thuần — React tự escape, không render HTML từ người dùng */}
              <span className="bubble__text">{m.text}</span>
              <span className="bubble__meta">
                <time dateTime={m.createdAt}>
                  {new Date(m.createdAt).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                </time>
                {m.pending && ' · đang gửi'}
                {m.failed && <span className="error"> · lỗi gửi</span>}
              </span>
            </li>
          );
        })}
      </ol>
      <div ref={endRef} />
    </div>
  );
}
