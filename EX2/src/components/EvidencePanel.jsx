import { useEffect, useState } from 'react';
import { useToolCall } from './useToolCall.js';

const PLAYERS = ['Himass', 'TanVuu'];

export default function EvidencePanel({ tool }) {
  const [player, setPlayer] = useState(undefined);
  const [state, run] = useToolCall(tool);

  useEffect(() => {
    run(player ? { player } : {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [player]);

  return (
    <section className="card" aria-labelledby="ev-h">
      <h2 id="ev-h">Telemetry bằng chứng <code>queryEvidenceTelemetry</code></h2>
      <div role="group" aria-label="Lọc tuyển thủ" className="row">
        <button type="button" className="chip" aria-pressed={!player} onClick={() => setPlayer(undefined)}>Tất cả</button>
        {PLAYERS.map((p) => (
          <button key={p} type="button" className="chip" aria-pressed={player === p} onClick={() => setPlayer(p)}>{p}</button>
        ))}
      </div>
      <div className="table-wrap" tabIndex={0} aria-label="Bảng telemetry">
        <table>
          <thead>
            <tr><th scope="col">Clip</th><th scope="col">Vòng</th><th scope="col">FPS</th><th scope="col">Ổn định</th><th scope="col">Recoil dọc</th><th scope="col">Desync</th><th scope="col">Cờ</th></tr>
          </thead>
          <tbody>
            {state.data?.results.map((r) => (
              <tr key={r.id}>
                <th scope="row">{r.id}</th>
                <td>{r.stage}</td>
                <td>{r.recordedFps}</td>
                <td>{r.fpsStabilityPct}%</td>
                <td>{r.verticalRecoilDegMean}° ± {r.verticalRecoilDegStd}</td>
                <td>{r.desyncMs} ms</td>
                <td>{r.flags.length ? r.flags.join(', ') : 'OK'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
