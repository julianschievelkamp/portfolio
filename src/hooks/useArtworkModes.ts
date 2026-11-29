import { useState } from "react";

export const modes = ["still", "depth", "motion"];

export const useArtworkModes = () => {
    const [currentMode, setCurrentMode] = useState("still");
    const [isMuted, setIsMuted] = useState(true);

    return {
        currentMode,
        setCurrentMode,
        isMuted,
        setIsMuted,
    };
};
