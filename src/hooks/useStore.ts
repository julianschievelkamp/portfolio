import { create } from "zustand";

import { portfolioData } from "data/portfolioData";
import { getTiltPermission } from "utils/deviceTilt/deviceTilt";
import { wrapIndex } from "utils/wrapIndex";

export const artworkModes = ["still", "depth", "motion"] as const;

export type ArtworkMode = (typeof artworkModes)[number];

interface State {
    activeIndex: number;
    // The mode chosen by the user, the shown mode can be lower (see useActiveMode)
    selectedMode: ArtworkMode;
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
    // -1 means that no item has been selected for the popup yet
    activeIndex: -1,
    // Depth by default, unless the tilt permission has to be requested by a click (iOS).
    // Safe for pre-rendering because the popup only gets content after a click.
    selectedMode: getTiltPermission() === "required" ? "still" : "depth",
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
