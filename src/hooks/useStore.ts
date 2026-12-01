import { create } from "zustand";

import { portfolioData } from "data/portfolioData";
import { wrapIndex } from "utils/wrapIndex";

export const artworkModes = ["still", "depth", "motion"] as const;

export type ArtworkMode = (typeof artworkModes)[number];

interface State {
    activeIndex: number;
    activeMode: ArtworkMode;
    isMuted: boolean;
    popupOpen: boolean;
    sidebarOpen: boolean;
}

interface Actions {
    setActiveIndex: (index: number) => void;
    setActiveMode: (mode: ArtworkMode) => void;
    setIsMuted: (isMuted: boolean) => void;
    setPopupOpen: (open: boolean) => void;
    setSidebarOpen: (open: boolean) => void;
}

export const useStore = create<State & Actions>((set) => ({
    // -1 means that no item has been selected for the popup yet
    activeIndex: -1,
    activeMode: "still",
    isMuted: true,
    popupOpen: false,
    sidebarOpen: false,

    setActiveIndex: (index) =>
        set({ activeIndex: wrapIndex(index, portfolioData.length) }),

    setActiveMode: (mode) => set({ activeMode: mode }),

    setIsMuted: (isMuted) => set({ isMuted }),

    setPopupOpen: (open) => set({ popupOpen: open }),

    setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
