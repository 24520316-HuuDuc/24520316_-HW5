import { useEffect, useState } from 'react';
import { fetchReels } from '../api.js';
import { demoReels } from '../demoData.js';

/**
 * Lấy reels từ server theo bộ lọc. Mỗi lần đổi bộ lọc, request cũ bị huỷ bằng AbortController
 * để không có response "đến muộn" ghi đè kết quả mới (race condition).
 *
 * Hook chỉ giữ dữ liệu "nguồn" (source of truth). Danh sách đã lọc được TÍNH TRONG RENDER
 * (useMemo ở App) — không dùng useEffect + setState để đồng bộ dữ liệu dẫn xuất.
 */
export function useReels(player, stage) {
  const [state, setState] = useState({ reels: [], status: 'loading', offline: false });

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ ...s, status: 'loading' }));

    fetchReels({ player, stage, signal: controller.signal })
      .then((reels) => {
        setState((prev) => ({ reels: mergeById(prev.reels, reels), status: 'ready', offline: false }));
      })
      .catch((err) => {
        if (err.name === 'AbortError') return; // request bị huỷ có chủ đích
        // API không chạy -> dùng dữ liệu demo để giao diện vẫn xem được
        setState({ reels: demoReels, status: 'ready', offline: true });
      });

    return () => controller.abort();
  }, [player, stage]);

  const patchReel = (id, patch) =>
    setState((s) => ({ ...s, reels: s.reels.map((r) => (r._id === id ? { ...r, ...patch } : r)) }));

  return { ...state, patchReel };
}

function mergeById(prev, next) {
  const map = new Map(prev.map((r) => [r._id, r]));
  for (const r of next) map.set(r._id, r);
  return [...map.values()];
}
