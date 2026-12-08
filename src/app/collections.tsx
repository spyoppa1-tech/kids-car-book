import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { addToCompare, COMPARE_MAX, readIdList, toggleId } from '../lib/collections';

// Saved on this device only, no login (PROMPT 7.1). Car ids only — nothing about the child.
const FAV_KEY = 'kcb.favorites';
const CMP_KEY = 'kcb.compare';

function load(key: string, max?: number): string[] {
  try {
    return readIdList(localStorage.getItem(key), max);
  } catch {
    return [];
  }
}
function store(key: string, list: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* private browsing: keep it for this visit */
  }
}

interface CollectionsValue {
  favorites: string[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  setFavorites: (ids: string[]) => void;
  compare: string[];
  inCompare: (id: string) => boolean;
  /** Adds or removes. Returns false when the basket is already full. */
  toggleCompare: (id: string) => boolean;
  setCompare: (ids: string[]) => void;
  /** A short friendly message at the bottom of the screen. */
  notice: string | null;
  notify: (text: string) => void;
}

const Ctx = createContext<CollectionsValue | null>(null);

export function CollectionsProvider({ children }: { children: ReactNode }) {
  const [favorites, setFav] = useState(() => load(FAV_KEY));
  const [compare, setCmp] = useState(() => load(CMP_KEY, COMPARE_MAX));
  const [notice, setNotice] = useState<string | null>(null);
  const timer = useRef<number>(undefined);

  useEffect(() => store(FAV_KEY, favorites), [favorites]);
  useEffect(() => store(CMP_KEY, compare), [compare]);

  const notify = useCallback((text: string) => {
    setNotice(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setNotice(null), 3500);
  }, []);

  const value = useMemo<CollectionsValue>(
    () => ({
      favorites,
      isFavorite: (id) => favorites.includes(id),
      toggleFavorite: (id) => setFav((l) => toggleId(l, id)),
      setFavorites: (ids) => setFav([...new Set(ids)]),
      compare,
      inCompare: (id) => compare.includes(id),
      toggleCompare: (id) => {
        if (compare.includes(id)) {
          setCmp(compare.filter((x) => x !== id));
          return true;
        }
        const r = addToCompare(compare, id);
        if (r.full) {
          notify(`비교는 ${COMPARE_MAX}대까지만 할 수 있어요`);
          return false;
        }
        setCmp(r.list);
        return true;
      },
      setCompare: (ids) => setCmp(ids.slice(0, COMPARE_MAX)),
      notice,
      notify,
    }),
    [favorites, compare, notice, notify],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCollections(): CollectionsValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useCollections must be used inside CollectionsProvider');
  return v;
}
