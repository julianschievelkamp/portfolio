import { useState } from "react";

export const modes = ["2D", "3D", "4D"];

export const useActiveItemControls = () => {
    const [currentMode, setCurrentMode] = useState("2D");

    return {
        currentMode,
        setCurrentMode,
    };
};
