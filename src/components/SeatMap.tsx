import type { Variant } from '../lib/types';

const SEAT = 30;
const GAP = 10;
const ROW_GAP = 14;
const PAD = 16;
const WHEEL_ROOM = 26;

/**
 * Seats seen from above, drawn only from seatLayout (PROMPT 5.4).
 * Front is at the top. Rows with fewer seats spread to the sides, leaving a walkway.
 */
export function SeatMap({ variant, width = 150, color = '#1E9E62' }: { variant: Variant; width?: number; color?: string }) {
  const layout = variant.seatLayout;
  const max = Math.max(...layout);
  const inner = max * SEAT + (max - 1) * GAP;
  const w = inner + PAD * 2;
  const h = WHEEL_ROOM + layout.length * SEAT + (layout.length - 1) * ROW_GAP + PAD * 2;
  const slot = SEAT + GAP;
  const xs = (count: number) =>
    count === max
      ? Array.from({ length: count }, (_, i) => i * slot)
      : count === 1
        ? [(inner - SEAT) / 2]
        : Array.from({ length: count }, (_, i) => (i * (inner - SEAT)) / (count - 1));
  const label = `좌석 모양: ${layout.map((n, i) => `${i + 1}줄 ${n}개`).join(', ')}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={width} role="img" aria-label={label} style={{ display: 'block', maxWidth: '100%' }}>
      <rect x="2" y="2" width={w - 4} height={h - 4} rx="26" fill="#F2F6FB" stroke="#C5D2E2" strokeWidth="3" />
      {layout.map((count, r) => {
        const y = PAD + WHEEL_ROOM + r * (SEAT + ROW_GAP);
        const type = variant.seatType?.[r];
        const pos = xs(count);
        return (
          <g key={r}>
            {type === 'bench' && (
              <rect x={PAD + pos[0] - 4} y={y - 4} width={pos[pos.length - 1] - pos[0] + SEAT + 8} height={SEAT + 8} rx="10" fill="#BFE5CF" />
            )}
            {pos.map((x, i) => {
              const driver = r === 0 && ((variant.driveSide === 'left' && i === 0) || (variant.driveSide === 'right' && i === count - 1));
              const cx = PAD + x + SEAT / 2;
              return (
                <g key={i}>
                  {driver && <circle cx={cx} cy={y - 13} r="8" fill="none" stroke="var(--ink)" strokeWidth="3" />}
                  <rect
                    x={PAD + x}
                    y={y}
                    width={SEAT}
                    height={SEAT}
                    rx="9"
                    fill={color}
                    stroke={type === 'captain' ? 'var(--ink)' : 'none'}
                    strokeWidth="3"
                  />
                  {/* a person on every seat, so children can count the family */}
                  <circle cx={cx} cy={y + 10} r="5" fill="#fff" />
                  <path d={`M${cx - 8} ${y + 25} q8 -11 16 0`} fill="#fff" />
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}
