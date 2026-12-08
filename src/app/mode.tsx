import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

// Parent mode lasts only for this visit (sessionStorage): closing the app returns to kid mode.
const KEY = 'kcb.parentMode';

interface ModeValue {
  parent: boolean;
  enterParent: () => void;
  exitParent: () => void;
}

const ModeContext = createContext<ModeValue | null>(null);

export function ModeProvider({ children }: { children: ReactNode }) {
  const [parent, setParent] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) === '1';
    } catch {
      return false;
    }
  });
  const set = useCallback((on: boolean) => {
    setParent(on);
    try {
      if (on) sessionStorage.setItem(KEY, '1');
      else sessionStorage.removeItem(KEY);
    } catch {
      /* storage may be unavailable (private mode) — keep it in memory only */
    }
  }, []);
  const value = useMemo(() => ({ parent, enterParent: () => set(true), exitParent: () => set(false) }), [parent, set]);
  return <ModeContext.Provider value={value}>{children}</ModeContext.Provider>;
}

export function useMode(): ModeValue {
  const v = useContext(ModeContext);
  if (!v) throw new Error('useMode must be used inside ModeProvider');
  return v;
}
