import type { ParallaxData } from "data/portfolioData";
import { useDelayedDeactivation } from "hooks/useDelayedDeactivation/useDelayedDeactivation";
import { useParallax } from "hooks/useParallax/useParallax";
import { useTiltPermission } from "hooks/useTiltPermission";
import { TRANSITION_DEFAULT } from "styles/variables";
import Text from "elements/components/Text/Text";

import { EnableButton, ParallaxCanvas } from "./Parallax.styles";

interface ParallaxProps {
    image: string;
    isActive: boolean;
    parallax: ParallaxData;
}

const Parallax = ({ image, isActive, parallax }: ParallaxProps) => {
    // Keeps running while the popup fades out, so the effect does not stop abruptly
    const isRunning = useDelayedDeactivation(isActive, TRANSITION_DEFAULT);
    const { canvasRef, isReady } = useParallax(image, parallax, isRunning);
    const { permission, requestPermission } = useTiltPermission();

    return (
        <>
            <ParallaxCanvas
                ref={canvasRef}
                aria-hidden="true"
                $isVisible={isReady}
            />

            {isReady && permission === "required" && (
                <EnableButton onClick={() => void requestPermission()}>
                    <Text bold color="white" whiteSpace="nowrap">
                        Enable 3D
                    </Text>
                </EnableButton>
            )}
        </>
    );
};

export default Parallax;
