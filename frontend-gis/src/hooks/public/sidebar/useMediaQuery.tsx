// import useState and useEffect dari React
import { useState, useEffect } from 'react';

export function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return; // SSR-safe
    const mql = window.matchMedia(query);

    const onChange = (e: MediaQueryListEvent | MediaQueryList) =>
      setMatches('matches' in e ? e.matches : (e as MediaQueryList).matches);

    // initial
    onChange(mql);

    // subscribe
    if (mql.addEventListener) mql.addEventListener('change', onChange as any);
    else mql.addListener(onChange as any);

    return () => {
      if (mql.removeEventListener) mql.removeEventListener('change', onChange as any);
      else mql.removeListener(onChange as any);
    };
  }, [query]);

  return matches;
}
