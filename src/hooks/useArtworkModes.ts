import { useState } from "react";

export const modes = ["still", "depth", "motion"];

export const useArtworkModes = () => {
    const [currentMode, setCurrentMode] = useState("still");

    return {
        currentMode,
        setCurrentMode,
    };
};
