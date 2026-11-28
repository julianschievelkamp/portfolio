import type { ParallaxData } from "data/portfolioData";
import { useParallax } from "hooks/useParallax/useParallax";

import { ParallaxCanvas } from "./Parallax.styles";

interface ParallaxProps {
    image: string;
    isActive: boolean;
    parallax: ParallaxData;
}

const Parallax = ({ image, isActive, parallax }: ParallaxProps) => {
    const { canvasRef, isReady } = useParallax(image, parallax, isActive);

    return (
        <ParallaxCanvas
            ref={canvasRef}
            aria-hidden="true"
            $isVisible={isReady}
        />
    );
};

export default Parallax;
