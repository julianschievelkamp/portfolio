import { create } from "zustand";

import { artworkData } from "data/artworkData";
import { wrapIndex } from "utils/wrapIndex";

export const artworkModes = ["still", "depth", "motion"] as const;

export type ArtworkMode = (typeof artworkModes)[number];

interface State {
    activeIndex: number;
    selectedMode: ArtworkMode | null;
    isMuted: boolean;
    popupOpen: boolean;
    printRequestOpen: boolean;
    sidebarOpen: boolean;
}

interface Actions {
    setActiveIndex: (index: number) => void;
    setSelectedMode: (mode: ArtworkMode) => void;
    setIsMuted: (isMuted: boolean) => void;
    setPopupOpen: (open: boolean) => void;
    setPrintRequestOpen: (open: boolean) => void;
    setSidebarOpen: (open: boolean) => void;
}

export const useStore = create<State & Actions>((set) => ({
    activeIndex: -1,
    selectedMode: null,
    isMuted: true,
    popupOpen: false,
    printRequestOpen: false,
    sidebarOpen: false,

    // The print request always belongs to the active artwork, so it closes on every change
    setActiveIndex: (index) =>
        set({
            activeIndex: wrapIndex(index, artworkData.length),
            printRequestOpen: false,
        }),

    setSelectedMode: (mode) => set({ selectedMode: mode }),

    setIsMuted: (isMuted) => set({ isMuted }),

    // The print request only exists inside the popup
    setPopupOpen: (open) =>
        set(
            open
                ? { popupOpen: true }
                : { popupOpen: false, printRequestOpen: false },
        ),

    setPrintRequestOpen: (open) => set({ printRequestOpen: open }),

    setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
