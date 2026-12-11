import { useEffect, useState } from 'react';

/**
 * Đo fps phát lại thực tế của <video> bằng requestVideoFrameCallback (Chrome/Edge/Safari).
 * Trả về null nếu trình duyệt không hỗ trợ hoặc video không chạy.
 */
export function useMeasuredFps(videoRef, active) {
  const [fps, setFps] = useState(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!active || !video || typeof video.requestVideoFrameCallback !== 'function') return;

    let handle;
    let frames = 0;
    let windowStart = performance.now();
    let lastPresented = null;

    const onFrame = (_now, meta) => {
      if (lastPresented !== null) frames += meta.presentedFrames - lastPresented;
      lastPresented = meta.presentedFrames;
      const elapsed = performance.now() - windowStart;
      if (elapsed >= 1000) {
        setFps(Math.round((frames * 1000 * 10) / elapsed) / 10);
        frames = 0;
        windowStart = performance.now();
      }
      handle = video.requestVideoFrameCallback(onFrame);
    };
    handle = video.requestVideoFrameCallback(onFrame);
    return () => video.cancelVideoFrameCallback?.(handle);
  }, [videoRef, active]);

  return fps;
}
