import { useEffect, useRef, useState } from 'react';
import { ROOMS } from '../rooms.js';
import { useRoomMessages } from '../hooks/useRoomMessages.js';
import { useConnectionState } from '../hooks/useConnectionState.js';
import MessageList from './MessageList.jsx';
import Composer from './Composer.jsx';

/**
 * Layout dùng CSS @container query (không phải media query): drawer phòng chat
 * chuyển từ off-canvas (< 600px) sang cột cố định (>= 600px) theo BỀ RỘNG CỦA SHELL.
 * ResizeObserver chỉ dùng để biết khi nào drawer cần `inert` cho trình đọc màn hình.
 */
export default function ChatShell({ user, onLogout }) {
  const shellRef = useRef(null);
  const [roomId, setRoomId] = useState(ROOMS[0].id);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [isWide, setIsWide] = useState(true);
  const room = ROOMS.find((r) => r.id === roomId);
  const { messages, status, error, send } = useRoomMessages(roomId);
  const conn = useConnectionState();

  useEffect(() => {
    const el = shellRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setIsWide(entry.contentRect.width >= 600));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!drawerOpen || isWide) return;
    const onKey = (e) => e.key === 'Escape' && setDrawerOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen, isWide]);

  function chooseRoom(id) {
    setRoomId(id);
    setDrawerOpen(false);
  }

  const drawerHidden = !isWide && !drawerOpen;

  return (
    <div className="shell" ref={shellRef} data-drawer-open={drawerOpen}>
      <nav id="room-drawer" className="drawer" aria-label="Danh sách phòng" inert={drawerHidden ? true : undefined}>
        <div className="drawer__head">
          <img src={user.photoURL || ''} alt="" className="avatar" referrerPolicy="no-referrer" />
          <div>
            <p className="drawer__name">{user.displayName}</p>
            <button type="button" className="link-btn" onClick={onLogout}>Đăng xuất</button>
          </div>
        </div>
        <ul className="rooms">
          {ROOMS.map((r) => (
            <li key={r.id}>
              <button
                type="button"
                className="room-btn"
                aria-current={r.id === roomId ? 'page' : undefined}
                onClick={() => chooseRoom(r.id)}
              >
                <span aria-hidden="true">{r.icon}</span>
                <span>
                  <strong>{r.name}</strong>
                  <small>{r.topic}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="conn" title="Chỉ 1 WebSocket dùng chung cho mọi phòng">
          <span className={`dot dot--${conn.state}`} aria-hidden="true" /> {conn.state}
          {conn.socketId ? ` · socket ${conn.socketId}` : ''}
        </p>
      </nav>

      {!isWide && drawerOpen && <div className="scrim" onClick={() => setDrawerOpen(false)} aria-hidden="true" />}

      <section className="room" aria-labelledby="room-title">
        <header className="room__head">
          <button
            type="button"
            className="icon-btn drawer-toggle"
            aria-expanded={drawerOpen}
            aria-controls="room-drawer"
            aria-label={drawerOpen ? 'Đóng danh sách phòng' : 'Mở danh sách phòng'}
            onClick={() => setDrawerOpen((o) => !o)}
          >
            ☰
          </button>
          <div>
            <h1 id="room-title">{room.name}</h1>
            <p className="muted small">{room.topic}</p>
          </div>
        </header>

        <MessageList messages={messages} status={status} error={error} meUid={user.uid} />
        <Composer roomName={room.name} onSend={(text) => send(text, user)} />
      </section>
    </div>
  );
}
