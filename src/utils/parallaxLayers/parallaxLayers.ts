import type { ParallaxData } from "data/artworkData/artworkData";
import type { ParallaxLayer } from "utils/parallaxRenderer/parallaxRenderer";

// Used where an artwork does not set its own focus or strength
export const DEFAULT_FOCUS = 0.5;
export const DEFAULT_STRENGTH = 0.03;

export const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.decoding = "async";
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error(`Could not load ${src}`));
        image.src = src;
    });

// Loads all images of the parallax effect: either the regular image with its depth map,
// or the completed background and the cut-out subject, each with its own depth map
export const loadLayers = async (
    image: string,
    parallax: ParallaxData,
): Promise<ParallaxLayer[]> => {
    if (parallax.kind === "single") {
        const [source, depthMap] = await Promise.all([
            loadImage(image),
            loadImage(parallax.depthMap),
        ]);

        return [{ image: source, depth: depthMap }];
    }

    const [background, backgroundDepth, foreground, foregroundDepth] =
        await Promise.all([
            loadImage(parallax.background),
            loadImage(parallax.backgroundDepthMap),
            loadImage(parallax.foreground),
            loadImage(parallax.foregroundDepthMap),
        ]);

    return [
        { image: background, depth: backgroundDepth },
        { image: foreground, depth: foregroundDepth },
    ];
};
