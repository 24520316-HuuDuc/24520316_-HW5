import { useEffect, useState } from 'react';
import { getPusher } from '../lib/pusher.js';

/** Hiển thị trạng thái + socket_id: dùng để chứng minh chỉ có 1 WebSocket suốt phiên */
export function useConnectionState() {
  const [info, setInfo] = useState({ state: 'initialized', socketId: null });
  useEffect(() => {
    const conn = getPusher().connection;
    const onChange = ({ current }) => setInfo({ state: current, socketId: conn.socket_id ?? null });
    conn.bind('state_change', onChange);
    setInfo({ state: conn.state, socketId: conn.socket_id ?? null });
    return () => conn.unbind('state_change', onChange);
  }, []);
  return info;
}
