import { useCallback, useEffect, useState } from 'react';
import { api } from '../lib/api.js';
import { getPusher } from '../lib/pusher.js';

/**
 * Lịch sử + realtime của 1 phòng.
 * Leak-free:
 *  - dùng chung 1 Pusher (1 WebSocket); đổi phòng chỉ unsubscribe kênh cũ, subscribe kênh mới
 *  - cleanup gỡ đúng handler đã bind (channel.unbind(event, handler)) trước khi unsubscribe
 *  - AbortController huỷ request lịch sử của phòng cũ
 *  - khử trùng theo _id / clientId nên tin không bị nhân đôi (optimistic + realtime)
 */
export function useRoomMessages(roomId) {
  const [state, setState] = useState({ roomId, messages: [], status: 'loading', error: null });

  // Reset ngay trong render khi đổi phòng (không cần effect đồng bộ state)
  if (state.roomId !== roomId) setState({ roomId, messages: [], status: 'loading', error: null });

  useEffect(() => {
    const controller = new AbortController();
    api
      .messages(roomId, controller.signal)
      .then((history) =>
        setState((s) => (s.roomId === roomId ? { ...s, messages: mergeMessages(history, s.messages), status: 'ready' } : s))
      )
      .catch((err) => {
        if (err.name !== 'AbortError') setState((s) => ({ ...s, status: 'error', error: err.message }));
      });

    const pusher = getPusher();
    const channelName = `private-room-${roomId}`;
    const channel = pusher.subscribe(channelName);
    const onMessage = (msg) =>
      setState((s) => (s.roomId === msg.roomId ? { ...s, messages: mergeMessages(s.messages, [msg]) } : s));
    channel.bind('message:new', onMessage);

    return () => {
      controller.abort();
      channel.unbind('message:new', onMessage);
      pusher.unsubscribe(channelName);
    };
  }, [roomId]);

  const send = useCallback(
    async (text, user) => {
      const clientId = crypto.randomUUID();
      const optimistic = {
        _id: `tmp-${clientId}`,
        clientId,
        roomId,
        text,
        pending: true,
        createdAt: new Date().toISOString(),
        author: { uid: user.uid, name: user.displayName, photoURL: user.photoURL }
      };
      setState((s) => ({ ...s, messages: [...s.messages, optimistic] }));
      try {
        const saved = await api.send(roomId, text, clientId);
        setState((s) => ({ ...s, messages: mergeMessages(s.messages, [saved]) }));
      } catch (err) {
        setState((s) => ({
          ...s,
          messages: s.messages.map((m) => (m.clientId === clientId ? { ...m, pending: false, failed: err.message } : m))
        }));
      }
    },
    [roomId]
  );

  return { ...state, send };
}

function mergeMessages(base, incoming) {
  const out = [...base];
  for (const msg of incoming) {
    const i = out.findIndex((m) => m._id === msg._id || (msg.clientId && m.clientId === msg.clientId));
    if (i === -1) out.push(msg);
    else out[i] = { ...msg, pending: false };
  }
  return out.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
}
