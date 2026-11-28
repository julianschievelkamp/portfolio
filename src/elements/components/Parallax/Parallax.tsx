import type { ParallaxData } from "data/portfolioData";
import { useParallax } from "hooks/useParallax/useParallax";
import { useTiltPermission } from "hooks/useTiltPermission";

import { EnableTiltButton, ParallaxCanvas } from "./Parallax.styles";

interface ParallaxProps {
    parallax: ParallaxData;
    image: string;
    isActive: boolean;
}

const Parallax = ({ image, isActive, parallax }: ParallaxProps) => {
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
                <EnableTiltButton
                    type="button"
                    onClick={() => void requestPermission()}
                >
                    Enable 3D tilt
                </EnableTiltButton>
            )}
        </>
    );
};

export default Parallax;
