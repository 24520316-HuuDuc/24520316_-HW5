import { Message, toPublic } from '../models/Message.js';
import { ROOM_IDS, channelFor } from '../rooms.js';

/**
 * Scoped MongoDB Change Stream:
 *  - chỉ nghe sự kiện `insert` của collection messages
 *  - chỉ cho 2 phòng hợp lệ (lọc ngay trên server MongoDB bằng $match, không kéo dữ liệu thừa)
 *  - chỉ lấy các trường cần thiết ($project)
 * Mỗi tin mới -> pusher.trigger('private-room-<id>', 'message:new', payload).
 * Tự kết nối lại khi lỗi, dùng resumeToken để không mất sự kiện.
 */
export function startMessageStream(pusher, { log = console } = {}) {
  let stream;
  let resumeToken;
  let closed = false;
  let retryMs = 1000;

  const pipeline = [
    { $match: { operationType: 'insert', 'fullDocument.roomId': { $in: ROOM_IDS } } },
    { $project: { _id: 1, operationType: 1, fullDocument: 1 } }
  ];

  function open() {
    stream = Message.watch(pipeline, resumeToken ? { resumeAfter: resumeToken } : {});

    stream.on('change', async (change) => {
      resumeToken = change._id;
      retryMs = 1000;
      const msg = toPublic(change.fullDocument);
      try {
        await pusher.trigger(channelFor(msg.roomId), 'message:new', msg);
      } catch (err) {
        log.error('[pusher] trigger failed', err.message);
      }
    });

    stream.on('error', (err) => {
      log.error('[change-stream] error:', err.message);
      stream.close().catch(() => {});
      if (!closed) {
        setTimeout(open, retryMs);
        retryMs = Math.min(retryMs * 2, 30000);
      }
    });

    log.log('[change-stream] watching messages for rooms:', ROOM_IDS.join(', '));
  }

  open();
  return async () => {
    closed = true;
    await stream?.close();
  };
}
