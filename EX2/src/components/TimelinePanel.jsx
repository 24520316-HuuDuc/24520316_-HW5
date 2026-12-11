import { useEffect, useState } from 'react';
import { useToolCall } from './useToolCall.js';

export default function TimelinePanel({ tool }) {
  const [player, setPlayer] = useState('Himass');
  const [state, run] = useToolCall(tool);

  useEffect(() => {
    run({ player });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player]);

  const d = state.data;
  return (
    <section className="card" aria-labelledby="tl-h">
      <h2 id="tl-h">Đối chiếu ban log <code>compareBanTimeline</code></h2>
      <label className="field">
        Tuyển thủ
        <select value={player} onChange={(e) => setPlayer(e.target.value)}>
          <option>Himass</option>
          <option>TanVuu</option>
        </select>
      </label>
      {d && (
        <>
          <p>
            Ban log: <time dateTime={d.ban.bannedAt}>{new Date(d.ban.bannedAt).toLocaleString('vi-VN')}</time> — {d.ban.reason}
          </p>
          <ol className="timeline">
            {d.evidence.map((e) => (
              <li key={e.id} data-after={e.secondsBeforeBan < 0}>
                <strong>{e.id}</strong> ({e.stage}):{' '}
                {e.secondsBeforeBan >= 0
                  ? `${e.secondsBeforeBan.toLocaleString('vi-VN')} giây trước ban`
                  : `${(-e.secondsBeforeBan).toLocaleString('vi-VN')} giây sau ban`}
              </li>
            ))}
          </ol>
          {d.closestEvidenceBeforeBan && (
            <p className="hint">
              Clip gần thời điểm ban nhất: <strong>{d.closestEvidenceBeforeBan.id}</strong> (
              {d.closestEvidenceBeforeBan.secondsBeforeBan}s trước).
            </p>
          )}
        </>
      )}
    </section>
  );
}
