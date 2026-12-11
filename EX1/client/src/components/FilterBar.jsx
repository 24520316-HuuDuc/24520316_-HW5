const label = (v) => (v === 'all' ? 'Tất cả' : v);

export default function FilterBar({ player, stage, players, stages, onPlayer, onStage }) {
  return (
    <nav className="filters" aria-label="Bộ lọc clip bằng chứng">
      <div role="group" aria-label="Tuyển thủ" className="chip-row">
        {players.map((p) => (
          <button key={p} type="button" className="chip" aria-pressed={player === p} onClick={() => onPlayer(p)}>
            {label(p)}
          </button>
        ))}
      </div>
      <div role="group" aria-label="Vòng đấu" className="chip-row">
        {stages.map((s) => (
          <button key={s} type="button" className="chip" aria-pressed={stage === s} onClick={() => onStage(s)}>
            {label(s)}
          </button>
        ))}
      </div>
    </nav>
  );
}
