import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { addStamp, readStamps, removeStamp, today, type Stamp } from '../lib/stamps';

// Play features (PROMPT 8): stamps keep only car id and date, on this device. Parents can turn play off (8.3).
const STAMP_KEY = 'kcb.stamps';
const PLAY_KEY = 'kcb.playOff';

interface PlayValue {
  playOn: boolean;
  setPlayOn: (on: boolean) => void;
  stamps: Stamp[];
  stampOf: (id: string) => Stamp | undefined;
  stamp: (id: string) => void;
  unstamp: (id: string) => void;
}

const Ctx = createContext<PlayValue | null>(null);

const get = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const put = (k: string, v: string | null) => {
  try {
    if (v === null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* private browsing */
  }
};

export function PlayProvider({ children }: { children: ReactNode }) {
  const [playOn, setPlay] = useState(() => get(PLAY_KEY) !== '1');
  const [stamps, setStamps] = useState(() => readStamps(get(STAMP_KEY)));
  useEffect(() => put(STAMP_KEY, JSON.stringify(stamps)), [stamps]);

  const setPlayOn = useCallback((on: boolean) => {
    setPlay(on);
    put(PLAY_KEY, on ? null : '1');
  }, []);

  const value = useMemo<PlayValue>(
    () => ({
      playOn,
      setPlayOn,
      stamps,
      stampOf: (id) => stamps.find((s) => s.id === id),
      stamp: (id) => setStamps((l) => addStamp(l, id, today())),
      unstamp: (id) => setStamps((l) => removeStamp(l, id)),
    }),
    [playOn, setPlayOn, stamps],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function usePlay(): PlayValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('usePlay must be used inside PlayProvider');
  return v;
}
