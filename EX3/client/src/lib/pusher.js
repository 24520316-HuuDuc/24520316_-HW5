import Pusher from 'pusher-js';
import { API_BASE } from './api.js';
import { getIdToken } from './firebase.js';

/**
 * SINGLETON: cả app chỉ có đúng 1 instance Pusher = đúng 1 WebSocket,
 * dù đổi phòng bao nhiêu lần hay nhận bao nhiêu tin. Các phòng chỉ là
 * subscribe/unsubscribe kênh trên cùng một kết nối.
 */
let instance = null;

export function getPusher() {
  if (instance) return instance;
  instance = new Pusher(import.meta.env.VITE_PUSHER_KEY, {
    cluster: import.meta.env.VITE_PUSHER_CLUSTER,
    forceTLS: true,
    channelAuthorization: {
      // Gửi kèm Firebase ID token để server xác thực kênh private-*
      customHandler: async ({ socketId, channelName }, callback) => {
        try {
          const token = await getIdToken();
          const res = await fetch(`${API_BASE}/api/pusher/auth`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({ socket_id: socketId, channel_name: channelName })
          });
          if (!res.ok) throw new Error(`Pusher auth ${res.status}`);
          callback(null, await res.json());
        } catch (err) {
          callback(err, null);
        }
      }
    }
  });
  return instance;
}

/** Gọi khi đăng xuất: đóng socket và xoá singleton */
export function disconnectPusher() {
  instance?.disconnect();
  instance = null;
}
