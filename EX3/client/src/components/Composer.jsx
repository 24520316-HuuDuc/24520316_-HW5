import { useState } from 'react';

export default function Composer({ roomName, onSend }) {
  const [text, setText] = useState('');
  const trimmed = text.trim();

  function submit(e) {
    e.preventDefault();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
  }

  return (
    <form className="composer" onSubmit={submit}>
      <label htmlFor="composer-input" className="sr-only">Nhắn vào {roomName}</label>
      <textarea
        id="composer-input"
        rows={1}
        maxLength={1000}
        value={text}
        placeholder={`Nhắn vào ${roomName}…`}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) submit(e);
        }}
      />
      <button type="submit" className="btn" disabled={!trimmed}>Gửi</button>
    </form>
  );
}
