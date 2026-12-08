import { useCallback, useState } from 'react';
import { parseMyHeight } from '../lib/measure';

// Only the child's height in cm is kept, on this device only (PROMPT 3.2). No name, nothing else.
const KEY = 'kcb.myHeight';

function read(): number | null {
  try {
    return parseMyHeight(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}

export function useMyHeight() {
  const [cm, setCm] = useState<number | null>(read);
  const save = useCallback((next: number | null) => {
    try {
      if (next === null) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, String(next));
    } catch {
      /* private browsing: keep it for this visit only */
    }
    setCm(next);
  }, []);
  return { cm, save };
}
