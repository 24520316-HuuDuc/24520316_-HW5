import ReelCard from './ReelCard.jsx';

export default function ReelsFeed({ reels, offline, onEndorsed }) {
  return (
    <section className="feed" role="feed" aria-label="Danh sách clip handcam">
      {reels.map((reel, i) => (
        // key = _id ổn định từ DB (không dùng index)
        <ReelCard
          key={reel._id}
          reel={reel}
          position={i + 1}
          total={reels.length}
          offline={offline}
          onEndorsed={onEndorsed}
        />
      ))}
    </section>
  );
}
