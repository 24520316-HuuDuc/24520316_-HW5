import { useRef, useState } from 'react';
import { useAutoplay } from '../hooks/useAutoplay.js';
import { useMeasuredFps } from '../hooks/useMeasuredFps.js';
import { endorseReel, getVoterId } from '../api.js';
import TelemetryHUD from './TelemetryHUD.jsx';

export default function ReelCard({ reel, position, total, offline, onEndorsed }) {
  const videoRef = useRef(null);
  const { isActive, blocked, manualPlay } = useAutoplay(videoRef);
  const measuredFps = useMeasuredFps(videoRef, isActive);
  const [endorseState, setEndorseState] = useState('idle'); // idle | pending | done | already | error
  const [message, setMessage] = useState('');

  const banDeltaSec = reel.serverBanLogAt
    ? Math.round((new Date(reel.serverBanLogAt) - new Date(reel.capturedAt)) / 1000)
    : null;

  async function handleEndorse() {
    if (offline) {
      setEndorseState('error');
      setMessage('Chế độ demo: hãy chạy server để ký thật.');
      return;
    }
    setEndorseState('pending');
    try {
      const { status, endorsements } = await endorseReel(reel._id, getVoterId());
      onEndorsed(reel._id, { endorsements });
      setEndorseState(status === 200 ? 'done' : 'already');
      setMessage(status === 200 ? 'Cảm ơn! Chữ ký đã được ghi nhận.' : 'Bạn đã ký cho clip này trước đó.');
    } catch (err) {
      setEndorseState('error');
      setMessage(`Lỗi: ${err.message}`);
    }
  }

  const signed = endorseState === 'done' || endorseState === 'already';

  return (
    <article className="reel" aria-labelledby={`t-${reel._id}`} aria-posinset={position} aria-setsize={total}>
      <video
        ref={videoRef}
        className="reel__video"
        src={reel.videoUrl}
        poster={reel.posterUrl || undefined}
        muted
        loop
        playsInline
        preload="metadata"
        aria-label={`Video: ${reel.title}`}
      />

      {blocked && (
        <button type="button" className="reel__tap" onClick={manualPlay}>
          ▶ Chạm để phát
        </button>
      )}

      <TelemetryHUD telemetry={reel.telemetry} measuredFps={measuredFps} banDeltaSec={banDeltaSec} />

      <div className="reel__meta">
        <p className="reel__tags">
          <span className="tag">{reel.playerTag}</span>
          <span className="tag tag--stage">{reel.stage}</span>
          <span className="muted">
            {position}/{total}
          </span>
        </p>
        <h2 id={`t-${reel._id}`} className="reel__title">
          {reel.title}
        </h2>
        <p className="muted small">
          Ghi lúc {new Date(reel.capturedAt).toLocaleString('vi-VN')}
          {reel.sourceNote ? ` · ${reel.sourceNote}` : ''}
        </p>

        <div className="reel__actions">
          <button
            type="button"
            className="endorse"
            aria-pressed={signed}
            disabled={endorseState === 'pending'}
            onClick={handleEndorse}
          >
            {signed ? '✓ Đã ký' : endorseState === 'pending' ? 'Đang gửi…' : '✍ Ký ủng hộ'}
            <span className="endorse__count">{(reel.endorsements || 0).toLocaleString('vi-VN')}</span>
          </button>
          <p className="small" role="status" aria-live="polite">
            {message}
          </p>
        </div>
      </div>
    </article>
  );
}
