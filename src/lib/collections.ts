// Favorites and the compare basket (PROMPT 7). Pure functions; storage lives in src/app/collections.tsx.
import type { Car } from './types';

export const COMPARE_MAX = 5;

export function toggleId(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

/** Adds a car to the basket. A sixth car is refused, never silently dropped. */
export function addToCompare(list: string[], id: string): { list: string[]; full: boolean } {
  if (list.includes(id)) return { list, full: false };
  if (list.length >= COMPARE_MAX) return { list, full: true };
  return { list: [...list, id], full: false };
}

/** "a,b,c" from the URL → ids, without duplicates, at most five. */
export function parseIds(text: string | null): string[] {
  if (!text) return [];
  return [...new Set(text.split(',').map((s) => s.trim()).filter(Boolean))].slice(0, COMPARE_MAX);
}

/** Stored lists may be old or edited by hand: keep only strings. */
export function readIdList(raw: string | null, max = Infinity): string[] {
  try {
    const v: unknown = JSON.parse(raw ?? '[]');
    if (!Array.isArray(v)) return [];
    return [...new Set(v.filter((x): x is string => typeof x === 'string'))].slice(0, max);
  } catch {
    return [];
  }
}

/** Favorites file for moving to another device (parent mode). Only car ids, nothing about the child. */
export interface FavoritesFile {
  app: 'kids-car-book';
  kind: 'favorites';
  version: 1;
  ids: string[];
}

export const favoritesFile = (ids: string[]): FavoritesFile => ({ app: 'kids-car-book', kind: 'favorites', version: 1, ids });

export function readFavoritesFile(text: string): string[] | null {
  try {
    const v = JSON.parse(text);
    if (v?.app !== 'kids-car-book' || v?.kind !== 'favorites' || !Array.isArray(v.ids)) return null;
    return v.ids.filter((x: unknown): x is string => typeof x === 'string');
  } catch {
    return null;
  }
}

export type CrownKey = 'length' | 'height' | 'seats';
export const CROWN_LABEL: Record<CrownKey, string> = {
  length: '제일 긴 차',
  height: '제일 높은 차',
  seats: '제일 많이 타는 차',
};

/** Which cars win each crown. Ties all win; no crown when every car is the same or a value is unknown. */
export function crowns(list: Car[]): Record<CrownKey, string[]> {
  const pick = (get: (c: Car) => number | null) => {
    const vals = list.map(get);
    if (list.length < 2 || vals.some((v) => v === null)) return [];
    const max = Math.max(...(vals as number[]));
    if ((vals as number[]).every((v) => v === max)) return [];
    return list.filter((_, i) => vals[i] === max).map((c) => c.id);
  };
  return {
    length: pick((c) => c.variant.dimensions.length),
    height: pick((c) => c.variant.dimensions.height),
    seats: pick((c) => c.variant.seats),
  };
}

/** Largest and smallest of a row of numbers, for the "숫자로 보기" table. Null when all are equal. */
export function extremes(vals: (number | null)[]): { max: number; min: number } | null {
  const known = vals.filter((v): v is number => v !== null);
  if (known.length < 2) return null;
  const max = Math.max(...known);
  const min = Math.min(...known);
  return max === min ? null : { max, min };
}
