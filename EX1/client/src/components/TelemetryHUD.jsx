function level(value, warn, bad) {
  if (value >= bad) return 'bad';
  if (value >= warn) return 'warn';
  return 'ok';
}

export default function TelemetryHUD({ telemetry, measuredFps, banDeltaSec }) {
  const { fps, verticalRecoilDeg, syncOffsetMs } = telemetry;
  return (
    <dl className="hud" aria-label="Recoil telemetry">
      <div className="hud__row">
        <dt>FPS (ghi)</dt>
        <dd data-level={fps >= 59.5 ? 'ok' : 'warn'}>{fps.toFixed(2)}</dd>
      </div>
      <div className="hud__row">
        <dt>FPS (đo)</dt>
        <dd>{measuredFps == null ? '—' : measuredFps.toFixed(1)}</dd>
      </div>
      <div className="hud__row">
        <dt>Recoil dọc</dt>
        <dd data-level={level(verticalRecoilDeg, 6, 9)}>{verticalRecoilDeg.toFixed(1)}°</dd>
      </div>
      <div className="hud__row">
        <dt>Sync offset</dt>
        <dd data-level={level(Math.abs(syncOffsetMs), 33, 66)}>{syncOffsetMs} ms</dd>
      </div>
      {banDeltaSec != null && (
        <div className="hud__row">
          <dt>Δ ban log</dt>
          <dd>{banDeltaSec > 0 ? `${banDeltaSec}s trước ban` : `${-banDeltaSec}s sau ban`}</dd>
        </div>
      )}
      <div className="hud__bar" aria-hidden="true">
        <span style={{ '--recoil': Math.min(verticalRecoilDeg / 12, 1) }} />
      </div>
    </dl>
  );
}
