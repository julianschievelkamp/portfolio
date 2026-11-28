import { useEffect, useState } from "react";

// Follows "isActive", but only turns off after "delay" milliseconds, e.g. so content keeps
// running until a closing transition has finished. Turning on happens immediately.
export const useDelayedDeactivation = (isActive: boolean, delay: number) => {
    const [isStillActive, setIsStillActive] = useState(isActive);

    if (isActive && !isStillActive) {
        setIsStillActive(true);
    }

    useEffect(() => {
        if (isActive) return;

        const timeout = setTimeout(() => setIsStillActive(false), delay);

        return () => clearTimeout(timeout);
    }, [isActive, delay]);

    return isActive || isStillActive;
};
