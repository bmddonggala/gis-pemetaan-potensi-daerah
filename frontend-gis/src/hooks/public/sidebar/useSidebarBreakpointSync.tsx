// import useEffect dari react
import { useEffect } from 'react';

// import hook useMediaQuery (mendeteksi kecocokan CSS media query)
import { useMediaQuery } from './useMediaQuery';

// import useSidebarStore dari Zustand (aksi applyBreakpoint untuk buka/tutup sidebar sesuai layar)
import { useSidebarStore } from '../../../stores/sidebar';

// breakpoint LG (1024px) sebagai default
const LG_UP = '(min-width: 1024px)';

export function useSidebarBreakpointSync(query: string = LG_UP) {

  // deteksi kecocokan CSS media query
  const isDesktop = useMediaQuery(query);

  // ambil aksi applyBreakpoint dari Zustand
  const applyBreakpoint = useSidebarStore((s) => s.applyBreakpoint);

  useEffect(() => {

    // terapkan breakpoint (buka/tutup sidebar sesuai layar)
    applyBreakpoint(isDesktop);
  }, [isDesktop, applyBreakpoint]);

  return isDesktop;
}
