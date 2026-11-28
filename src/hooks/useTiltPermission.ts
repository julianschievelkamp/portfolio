import { useSyncExternalStore } from "react";

import {
    getTiltPermission,
    requestTiltPermission,
    subscribeToTiltPermission,
} from "utils/deviceTilt/deviceTilt";

// Permission for the tilt sensor. "required" means a button has to ask for it (iOS).
export const useTiltPermission = () => {
    const permission = useSyncExternalStore(
        subscribeToTiltPermission,
        getTiltPermission,
        // There is no sensor during pre-rendering
        () => "unsupported" as const,
    );

    return { permission, requestPermission: requestTiltPermission };
};
