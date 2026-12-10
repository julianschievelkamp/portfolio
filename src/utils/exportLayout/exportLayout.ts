// Width of every export, the width Instagram displays in the feed
export const EXPORT_WIDTH = 1080;
// Most extreme formats Instagram shows uncropped in the feed (width to height)
export const MIN_FEED_ASPECT = 3 / 4;
export const MAX_FEED_ASPECT = 1.91;

export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface ExportLayout {
    width: number;
    height: number;
    // Area of the artwork within the export, the rest is margin
    artwork: Rect;
}

// Reads aspect ratios such as "2/3" or "1/1" as width divided by height
export const parseAspectRatio = (value: string) => {
    const [width, height] = value.split("/").map(Number);

    if (!(width > 0) || !(height > 0)) {
        throw new Error(`Invalid aspect ratio: ${value}`);
    }

    return width / height;
};

// Video encoders require even dimensions
const toEven = (value: number) => Math.round(value / 2) * 2;

// Artworks within the formats of the feed keep their own format. Narrower or wider ones
// are placed into the most extreme feed format with margins instead of being cropped.
export const getExportLayout = (aspectRatio: number): ExportLayout => {
    const frameAspect = Math.min(
        Math.max(aspectRatio, MIN_FEED_ASPECT),
        MAX_FEED_ASPECT,
    );
    const width = EXPORT_WIDTH;
    const height = toEven(width / frameAspect);

    // Narrower than the frame: full height, margins left and right
    if (aspectRatio < frameAspect) {
        const artworkWidth = Math.round(height * aspectRatio);

        return {
            width,
            height,
            artwork: {
                x: Math.round((width - artworkWidth) / 2),
                y: 0,
                width: artworkWidth,
                height,
            },
        };
    }

    // Wider than the frame: full width, margins above and below
    if (aspectRatio > frameAspect) {
        const artworkHeight = Math.round(width / aspectRatio);

        return {
            width,
            height,
            artwork: {
                x: 0,
                y: Math.round((height - artworkHeight) / 2),
                width,
                height: artworkHeight,
            },
        };
    }

    return { width, height, artwork: { x: 0, y: 0, width, height } };
};
