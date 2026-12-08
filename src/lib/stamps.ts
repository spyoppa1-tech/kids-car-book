// "봤어요!" stamps (PROMPT 8.2): which car was seen and on which day. No place, no photo.
import type { Car } from './types';

export interface Stamp {
  id: string;
  /** YYYY-MM-DD, the day it was first seen. */
  date: string;
}

export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function readStamps(raw: string | null): Stamp[] {
  try {
    const v: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(v)) return [];
    const seen = new Set<string>();
    const out: Stamp[] = [];
    for (const s of v) {
      if (typeof s?.id !== 'string' || typeof s?.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s.date) || seen.has(s.id)) continue;
      seen.add(s.id);
      out.push({ id: s.id, date: s.date }); // keep only these two, whatever else was stored
    }
    return out;
  } catch {
    return [];
  }
}

export const addStamp = (list: Stamp[], id: string, date: string): Stamp[] =>
  list.some((s) => s.id === id) ? list : [...list, { id, date }];
export const removeStamp = (list: Stamp[], id: string): Stamp[] => list.filter((s) => s.id !== id);

/** "12월 8일" */
export const dayLabel = (date: string) => {
  const [, m, d] = date.split('-').map(Number);
  return `${m}월 ${d}일`;
};

export interface Goal {
  id: string;
  title: string;
  target: number;
  match: (c: Car) => boolean;
  /** Count different brands instead of cars. */
  byBrand?: boolean;
}

/** Challenges from the prompt's examples. One that the book cannot fill yet is hidden, not shown impossible. */
export const GOALS: Goal[] = [
  { id: 'rows3-suv', title: '3열 SUV 5대 찾기', target: 5, match: (c) => c.variant.rows >= 3 && c.variant.bodyType === 'suv' },
  { id: 'rows3', title: '3열 이상 차 5대 찾기', target: 5, match: (c) => c.variant.rows >= 3 },
  { id: 'mpv', title: '미니밴 2대 찾기', target: 2, match: (c) => c.variant.bodyType === 'mpv' },
  { id: 'seats9', title: '9명 넘게 타는 차 찾기', target: 1, match: (c) => c.variant.seats >= 9 },
  { id: 'two-seat', title: '2인승 차 찾기', target: 1, match: (c) => c.variant.seats === 2 },
  { id: 'de-brands', title: '독일 브랜드 3개 찾기', target: 3, match: (c) => c.brand.country === 'DE', byBrand: true },
  { id: 'kr-brands', title: '한국 브랜드 3개 찾기', target: 3, match: (c) => c.brand.country === 'KR', byBrand: true },
];

const amount = (list: Car[], g: Goal) => (g.byBrand ? new Set(list.filter(g.match).map((c) => c.brand.id)).size : list.filter(g.match).length);

export function goalProgress(all: Car[], seen: Car[]) {
  return GOALS.filter((g) => amount(all, g) >= g.target).map((g) => ({
    goal: g,
    done: Math.min(amount(seen, g), g.target),
  }));
}

/** Stamp boards per brand or per body shape: how many of that group were seen. */
export function boards(all: Car[], seen: Car[], key: (c: Car) => string) {
  const groups = new Map<string, { total: number; seen: number; sample: Car }>();
  for (const c of all) {
    const k = key(c);
    const g = groups.get(k) ?? { total: 0, seen: 0, sample: c };
    g.total++;
    groups.set(k, g);
  }
  for (const c of seen) {
    const g = groups.get(key(c));
    if (g) g.seen++;
  }
  return [...groups.entries()].map(([k, g]) => ({ key: k, ...g }));
}
