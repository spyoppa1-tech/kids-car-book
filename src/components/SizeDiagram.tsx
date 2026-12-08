import { SHAPES } from './CarSilhouette';

/** Highest point of a silhouette path (smallest y), so the height arrow starts at the roof. */
function roofOf(d: string): number {
  const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
  let top = Infinity;
  for (let i = 1; i < nums.length; i += 2) top = Math.min(top, nums[i]);
  return top;
}

/**
 * The car from the side with arrows for 차 길이, 차 키 and 바퀴 사이 거리 (PROMPT 5.1).
 * Only words go on the picture; the numbers stay in the bars, so nothing overlaps on a phone (9.4).
 */
export function SizeDiagram({ type }: { type: string }) {
  const s = SHAPES[type] ?? SHAPES.sedan;
  const roof = roofOf(s.d);
  const ground = 38;
  const [w1, w2] = s.wheels;
  const arrow = (x1: number, y1: number, x2: number, y2: number, color: string) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="1.6" markerStart={`url(#a-${color.slice(1)})`} markerEnd={`url(#a-${color.slice(1)})`} />
  );
  const marker = (color: string) => (
    <marker id={`a-${color.slice(1)}`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M0 0 L10 5 L0 10 z" fill={color} />
    </marker>
  );
  return (
    <div className="size-diagram card">
      <svg viewBox="-4 -22 140 82" role="img" aria-label="차 길이, 차 키, 바퀴 사이 거리를 재는 곳" style={{ display: 'block', width: '100%' }}>
        <defs>
          {marker('#1F6FD6')}
          {marker('#B8381F')}
          {marker('#17804F')}
        </defs>
        <path d={s.d} fill="#D5DBE3" />
        {s.wheels.map((x) => (
          <circle key={x} cx={x} cy={31} r={7} fill="var(--ink)" />
        ))}
        <line x1="-2" y1={ground} x2="104" y2={ground} stroke="#C5D2E2" strokeWidth="1.2" />
        {arrow(3, -8, 98, -8, '#1F6FD6')}
        <text x="50.5" y="-13" textAnchor="middle" fontSize="8" fill="#1F6FD6" fontFamily="var(--font-head)">차 길이</text>
        {arrow(106, roof, 106, ground, '#B8381F')}
        <text x="110" y={(roof + ground) / 2 + 3} fontSize="8" fill="#B8381F" fontFamily="var(--font-head)">차 키</text>
        {arrow(w1, 46, w2, 46, '#17804F')}
        <text x={(w1 + w2) / 2} y="57" textAnchor="middle" fontSize="8" fill="#17804F" fontFamily="var(--font-head)">바퀴 사이 거리</text>
      </svg>
    </div>
  );
}
