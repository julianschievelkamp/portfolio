import { useState } from "react";

export const modes = ["2D", "3D", "4D"];

export const useArtworkMode = () => {
    const [currentMode, setCurrentMode] = useState("2D");

    return {
        currentMode,
        setCurrentMode,
    };
};
