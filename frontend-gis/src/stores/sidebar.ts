import { create } from 'zustand';

type SidebarState = {
    isOpen: boolean;                 // status saat ini (true = terbuka)
    setOpen: (v: boolean) => void;   // set manual
    toggle: () => void;              // buka/tutup
    open: () => void;                // paksa buka
    close: () => void;               // paksa tutup
    // helper: di desktop default open, di mobile default close
    applyBreakpoint: (isDesktop: boolean) => void;
};

export const useSidebarStore = create<SidebarState>((set) => ({
    isOpen: false,
    setOpen: (v) => set({ isOpen: v }),
    toggle: () => set((s) => ({ isOpen: !s.isOpen })),
    open: () => set({ isOpen: true }),
    close: () => set({ isOpen: false }),
    applyBreakpoint: (isDesktop) => set({ isOpen: isDesktop }),
}));
