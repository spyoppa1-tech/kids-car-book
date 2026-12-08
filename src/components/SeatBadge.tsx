import type { Variant } from '../lib/types';

/** "3열 · 7인승" — the badge kids care about most. */
export function SeatBadge({ variant, big = false }: { variant: Variant; big?: boolean }) {
  return (
    <span className={`badge${big ? ' big' : ''}`}>
      {variant.rows}열 · {variant.seats}인승
    </span>
  );
}
