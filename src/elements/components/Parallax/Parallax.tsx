import type { ParallaxData } from "data/artworkData/artworkData";
import { useParallaxEffect } from "hooks/useParallaxEffect/useParallaxEffect";

import { Canvas } from "./Parallax.styles";

interface ParallaxProps {
    image: string;
    isActive: boolean;
    parallax: ParallaxData;
}

const Parallax = ({ image, isActive, parallax }: ParallaxProps) => {
    const { canvasRef, isReady } = useParallaxEffect(image, parallax, isActive);

    return <Canvas ref={canvasRef} aria-hidden="true" $isVisible={isReady} />;
};

export default Parallax;
