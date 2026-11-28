import type { ParallaxData } from "data/portfolioData";
import { useParallax } from "hooks/useParallax/useParallax";
import { useTiltPermission } from "hooks/useTiltPermission";
import Text from "elements/components/Text/Text";

import { EnableButton, ParallaxCanvas } from "./Parallax.styles";

interface ParallaxProps {
    image: string;
    isActive: boolean;
    parallax: ParallaxData;
}

const Parallax = ({ image, isActive, parallax }: ParallaxProps) => {
    // Zooms out on deactivation before it stops, so it never ends abruptly
    const { canvasRef, isReady } = useParallax(image, parallax, isActive);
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
