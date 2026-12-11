import { useEffect, useState } from 'react';

/**
 * Tự phát video khi >= 60% khung hình nằm trong viewport, tự dừng khi lướt qua.
 * video.play() trả về Promise và có thể bị trình duyệt từ chối (autoplay policy)
 * -> luôn .catch() để không có "Uncaught (in promise)" và hiện nút "Chạm để phát".
 */
export function useAutoplay(videoRef, { threshold = 0.6 } = {}) {
  const [isActive, setIsActive] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= threshold;
        setIsActive(visible);
        if (visible) {
          const p = video.play();
          if (p && typeof p.catch === 'function') {
            p.then(() => setBlocked(false)).catch((err) => {
              if (err.name !== 'AbortError') setBlocked(true);
            });
          }
        } else {
          video.pause();
        }
      },
      { threshold: [0, threshold, 1] }
    );

    observer.observe(video);
    return () => {
      observer.disconnect();
      video.pause();
    };
  }, [videoRef, threshold]);

  const manualPlay = () => {
    const video = videoRef.current;
    if (!video) return;
    video.play().then(() => setBlocked(false)).catch(() => setBlocked(true));
  };

  return { isActive, blocked, manualPlay };
}
