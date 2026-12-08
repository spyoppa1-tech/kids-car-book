import type { Variant } from '../lib/types';

/** "3열 · 7인승" — the badge kids care about most. */
export function SeatBadge({ variant, big = false }: { variant: Variant; big?: boolean }) {
  return (
    <span className={`badge${big ? ' big' : ''}`}>
      {variant.rows}열 · {variant.seats}인승
    </span>
  );
}

/**
 * Card version: the same two facts as two pills ([3열] [7인승]) that can sit on two lines,
 * so narrow cards keep the full badge size instead of shrinking the text.
 */
export function SeatPills({ variant }: { variant: Variant }) {
  return (
    <span className="seat-pills" aria-label={`${variant.rows}열 · ${variant.seats}인승`}>
      <span className="pill pill-rows" aria-hidden="true">{variant.rows}열</span>
      <span className="pill pill-seats" aria-hidden="true">{variant.seats}인승</span>
    </span>
  );
}
