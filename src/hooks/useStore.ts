import { create } from "zustand";

import { portfolioData } from "data/portfolioData";
import { wrapIndex } from "utils/wrapIndex";

export const artworkModes = ["still", "depth", "motion"] as const;

export type ArtworkMode = (typeof artworkModes)[number];

interface State {
    activeIndex: number;
    selectedMode: ArtworkMode | null;
    isMuted: boolean;
    popupOpen: boolean;
    sidebarOpen: boolean;
}

interface Actions {
    setActiveIndex: (index: number) => void;
    setSelectedMode: (mode: ArtworkMode) => void;
    setIsMuted: (isMuted: boolean) => void;
    setPopupOpen: (open: boolean) => void;
    setSidebarOpen: (open: boolean) => void;
}

export const useStore = create<State & Actions>((set) => ({
    activeIndex: -1,
    selectedMode: null,
    isMuted: true,
    popupOpen: false,
    sidebarOpen: false,

    setActiveIndex: (index) =>
        set({ activeIndex: wrapIndex(index, portfolioData.length) }),

    setSelectedMode: (mode) => set({ selectedMode: mode }),

    setIsMuted: (isMuted) => set({ isMuted }),

    setPopupOpen: (open) => set({ popupOpen: open }),

    setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
