// Car search for kids: Korean, English, aliases, initials (ㅋㄴㅂ) and small typos.
import Fuse from 'fuse.js';
import { choseong, hasBareConsonant, jamo, normalize } from './hangul';
import type { Car } from './types';

interface Entry {
  car: Car;
  /** Normalized names: "카니발", "기아카니발", "carnival", "kiacarnival", aliases… */
  names: string[];
  initials: string[];
  spelled: string[];
}

function namesOf(c: Car): string[] {
  const raw = [
    c.model.nameKo,
    c.model.nameEn,
    `${c.brand.nameKo}${c.model.nameKo}`,
    `${c.brand.nameEn}${c.model.nameEn}`,
    c.brand.nameKo,
    c.brand.nameEn,
    ...(c.model.aliases ?? []),
  ];
  return [...new Set(raw.map(normalize).filter(Boolean))];
}

export interface Searcher {
  /** Matching cars, best first. An empty query returns nothing. */
  search(query: string): Car[];
}

export function makeSearcher(cars: Car[]): Searcher {
  const entries: Entry[] = cars.map((car) => {
    const names = namesOf(car);
    return { car, names, initials: names.map(choseong), spelled: names.map(jamo) };
  });
  const fuse = new Fuse(entries, {
    keys: ['spelled'],
    includeScore: true,
    ignoreLocation: true,
    threshold: 0.34,
    minMatchCharLength: 2,
  });

  return {
    search(query: string): Car[] {
      const q = normalize(query);
      if (!q) return [];
      const rank = new Map<Car, number>();
      const add = (car: Car, score: number) => {
        const old = rank.get(car);
        if (old === undefined || score < old) rank.set(car, score);
      };

      for (const e of entries) {
        if (e.names.some((n) => n === q)) add(e.car, 0);
        else if (e.names.some((n) => n.startsWith(q))) add(e.car, 1);
        else if (e.names.some((n) => n.includes(q))) add(e.car, 2);
        else if (hasBareConsonant(q)) {
          // "ㅋㄴㅂ" or a mix like "카ㄴㅂ": compare first consonants only.
          const qi = choseong(q);
          if (e.initials.some((n) => n.startsWith(qi))) add(e.car, 3);
          else if (e.initials.some((n) => n.includes(qi))) add(e.car, 4);
        }
      }
      // Typos only when nothing matched directly, so "기아" never pulls in unrelated cars.
      if (rank.size === 0 && q.length >= 2 && !hasBareConsonant(q)) {
        for (const r of fuse.search(jamo(q))) add(r.item.car, 5 + (r.score ?? 1));
      }
      return [...rank.entries()].sort((a, b) => a[1] - b[1]).map(([car]) => car);
    },
  };
}
