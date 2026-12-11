/**
 * Marquee thuần CSS (@keyframes). Nội dung được nhân đôi để vòng lặp liền mạch;
 * bản sao thứ 2 aria-hidden để screen reader không đọc 2 lần.
 * Tự dừng khi người dùng bật prefers-reduced-motion (xem styles.css).
 */
export default function Marquee({ items }) {
  const text = items.join('   •   ');
  return (
    <div className="marquee" role="marquee" aria-label={text}>
      <div className="marquee__track">
        <span>{text}   •   </span>
        <span aria-hidden="true">{text}   •   </span>
      </div>
    </div>
  );
}
