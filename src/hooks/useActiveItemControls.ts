import { useState } from "react";

export const modes = ["2D", "3D", "4D"];

export const useActiveItemControls = () => {
    const [mode, setMode] = useState("2D");

    return {
        mode,
        setMode,
    };
};
