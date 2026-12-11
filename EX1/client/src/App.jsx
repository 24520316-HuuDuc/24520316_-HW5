import { useMemo, useState } from 'react';
import { useReels } from './hooks/useReels.js';
import FilterBar from './components/FilterBar.jsx';
import ReelsFeed from './components/ReelsFeed.jsx';
import Marquee from './components/Marquee.jsx';

export const PLAYERS = ['all', 'Himass', 'TanVuu'];
export const STAGES = ['all', 'Qualifier', 'Group Stage', 'Grand Final'];

export default function App() {
  const [player, setPlayer] = useState('all');
  const [stage, setStage] = useState('all');
  const { reels, status, offline, patchReel } = useReels(player, stage);

  // Dữ liệu dẫn xuất: tính ngay trong render, không useEffect/setState trung gian.
  const visibleReels = useMemo(
    () =>
      reels
        .filter((r) => (player === 'all' || r.playerTag === player) && (stage === 'all' || r.stage === stage))
        .sort((a, b) => new Date(a.capturedAt) - new Date(b.capturedAt)),
    [reels, player, stage]
  );

  const totalEndorsements = useMemo(
    () => visibleReels.reduce((sum, r) => sum + (r.endorsements || 0), 0),
    [visibleReels]
  );

  return (
    <div className="app">
      <header className="topbar">
        <h1 className="brand">#JusticeForHimassTanVuu</h1>
        <Marquee
          items={[
            '60fps Handcam POV Archive',
            'Frame Recoil Telemetry HUD',
            `${totalEndorsements.toLocaleString('vi-VN')} chữ ký trong bộ lọc hiện tại`,
            offline ? 'Chế độ DEMO: API chưa chạy' : 'Đã kết nối API'
          ]}
        />
        <FilterBar
          player={player}
          stage={stage}
          players={PLAYERS}
          stages={STAGES}
          onPlayer={setPlayer}
          onStage={setStage}
        />
      </header>

      <main id="feed" aria-busy={status === 'loading'}>
        {visibleReels.length === 0 && status === 'ready' ? (
          <p className="empty" role="status">Không có clip nào khớp bộ lọc.</p>
        ) : (
          <ReelsFeed reels={visibleReels} offline={offline} onEndorsed={patchReel} />
        )}
      </main>
    </div>
  );
}
