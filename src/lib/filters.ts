// Filters and sorting for the car list. All state lives in the URL (PROMPT 6.4),
// so refreshing or sharing a link shows the same list.
import type { Car, Confidence } from './types';

/** Kid sorts: big / small / new. Parent sorts add the rest. */
export const KID_SORTS = ['big', 'small', 'new'] as const;
export const PARENT_SORTS = ['name', 'new', 'big', 'small', 'width', 'height', 'wheelbase', 'seats'] as const;
export type SortKey = (typeof PARENT_SORTS)[number];

export interface Filters {
  q: string;
  rows?: number;
  /** "5" means exactly 5 seats, "9+" means 9 or more. */
  seats?: string;
  shape?: string;
  era?: 'now' | 'old';
  brand?: string;
  /** Parent mode only. */
  segment?: string;
  confidence?: Confidence;
  sort?: SortKey;
}

export const FILTER_KEYS = ['rows', 'seats', 'shape', 'era', 'brand', 'segment', 'confidence'] as const;

export function parseFilters(p: URLSearchParams, parent: boolean): Filters {
  const rows = Number(p.get('rows'));
  const sort = p.get('sort') as SortKey | null;
  const allowedSorts: readonly string[] = parent ? PARENT_SORTS : KID_SORTS;
  const era = p.get('era');
  const f: Filters = {
    q: p.get('q') ?? '',
    rows: Number.isInteger(rows) && rows > 0 ? rows : undefined,
    seats: p.get('seats') ?? undefined,
    shape: p.get('shape') ?? undefined,
    era: era === 'now' || era === 'old' ? era : undefined,
    brand: p.get('brand') ?? undefined,
    sort: sort && allowedSorts.includes(sort) ? sort : undefined,
  };
  if (parent) {
    f.segment = p.get('segment') ?? undefined;
    f.confidence = (p.get('confidence') as Confidence | null) ?? undefined;
  }
  return f;
}

/** Turns one chip on, or off when it is already on (PROMPT 6.3). */
export function toggleParam(p: URLSearchParams, key: string, value: string): URLSearchParams {
  const next = new URLSearchParams(p);
  if (next.get(key) === value) next.delete(key);
  else next.set(key, value);
  return next;
}

/** "처음으로": every chip off; the search words stay. */
export function clearFilters(p: URLSearchParams): URLSearchParams {
  const next = new URLSearchParams();
  const q = p.get('q');
  if (q) next.set('q', q);
  return next;
}

export const hasFilters = (f: Filters) => FILTER_KEYS.some((k) => f[k] !== undefined) || f.sort !== undefined;

export function seatsMatch(seats: number, chip: string): boolean {
  if (chip.endsWith('+')) return seats >= Number(chip.slice(0, -1));
  return seats === Number(chip);
}

export function applyFilters(list: Car[], f: Filters): Car[] {
  return list.filter((c) => {
    const v = c.variant;
    if (f.rows !== undefined && v.rows !== f.rows) return false;
    if (f.seats !== undefined && !seatsMatch(v.seats, f.seats)) return false;
    if (f.shape !== undefined && v.bodyType !== f.shape) return false;
    if (f.brand !== undefined && c.brand.id !== f.brand) return false;
    if (f.era === 'now' && c.generation.to !== null) return false;
    if (f.era === 'old' && c.generation.to === null) return false;
    if (f.segment !== undefined && v.segment !== f.segment) return false;
    if (f.confidence !== undefined && v.confidence !== f.confidence) return false;
    return true;
  });
}

const byName = (a: Car, b: Car) =>
  a.brand.nameKo.localeCompare(b.brand.nameKo, 'ko') ||
  a.nameKo.localeCompare(b.nameKo, 'ko') ||
  a.variant.seats - b.variant.seats;

/** Bigger first; cars with an unknown number always go last. */
function bySize(pick: (c: Car) => number | null, dir: 1 | -1) {
  return (a: Car, b: Car) => {
    const x = pick(a);
    const y = pick(b);
    if (x === null && y === null) return byName(a, b);
    if (x === null) return 1;
    if (y === null) return -1;
    return (x - y) * dir || byName(a, b);
  };
}

const COMPARE: Record<SortKey, (a: Car, b: Car) => number> = {
  name: byName,
  new: (a, b) => b.generation.from - a.generation.from || byName(a, b),
  big: bySize((c) => c.variant.dimensions.length, -1),
  small: bySize((c) => c.variant.dimensions.length, 1),
  width: bySize((c) => c.variant.dimensions.width, -1),
  height: bySize((c) => c.variant.dimensions.height, -1),
  wheelbase: bySize((c) => c.variant.dimensions.wheelbase, -1),
  seats: bySize((c) => c.variant.seats, -1),
};

/** With search words and no sort chosen, the best match stays first. */
export function sortCars(list: Car[], f: Filters): Car[] {
  if (!f.sort && f.q) return list;
  return [...list].sort(COMPARE[f.sort ?? 'name']);
}

/** Chip choices that exist in the list, so no chip leads to an empty page. */
export function chipOptions(list: Car[]) {
  const rows = [...new Set(list.map((c) => c.variant.rows))].sort((a, b) => a - b);
  const small = [...new Set(list.map((c) => c.variant.seats).filter((s) => s < 9))].sort((a, b) => a - b);
  const seats = [...small.map(String), ...(list.some((c) => c.variant.seats >= 9) ? ['9+'] : [])];
  const shapes = [...new Set(list.map((c) => c.variant.bodyType))];
  const brands = [...new Map(list.map((c) => [c.brand.id, c.brand])).values()];
  const segments = [...new Set(list.map((c) => c.variant.segment))];
  const eras = {
    now: list.some((c) => c.generation.to === null),
    old: list.some((c) => c.generation.to !== null),
  };
  return { rows, seats, shapes, brands, segments, eras };
}

export const seatsLabel = (chip: string) => (chip.endsWith('+') ? `${chip.slice(0, -1)}인승 이상` : `${chip}인승`);
