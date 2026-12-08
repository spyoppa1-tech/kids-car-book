import { useEffect, useState } from 'react';

export type Band = 'phone' | 'portrait' | 'landscape';

const bandNow = (): Band =>
  typeof window === 'undefined' || window.innerWidth >= 1024 ? 'landscape' : window.innerWidth >= 600 ? 'portrait' : 'phone';

/** Screen band from PROMPT 9.2, updated when the tablet is turned. */
export function useBand(): Band {
  const [band, setBand] = useState(bandNow);
  useEffect(() => {
    const on = () => setBand(bandNow());
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  return band;
}
