import type { ArtworkData } from "data/artworkData/artworkData";
import {
    type ExportLayout,
    getExportLayout,
    parseAspectRatio,
} from "utils/exportLayout/exportLayout";
import { pickVideoMimeType } from "utils/exportFile/exportFile";
import { createLoopMotion } from "utils/loopMotion/loopMotion";
import {
    DEFAULT_FOCUS,
    DEFAULT_STRENGTH,
    loadImage,
    loadLayers,
} from "utils/parallaxLayers/parallaxLayers";
import { createParallaxRenderer } from "utils/parallaxRenderer/parallaxRenderer";

// One calm loop of the movement
export const LOOP_DURATION = 8000;
export const FRAME_RATE = 30;
export const FRAME_COUNT = (LOOP_DURATION / 1000) * FRAME_RATE;
const FRAME_DURATION = 1000 / FRAME_RATE;
// High bitrate, since Instagram compresses the upload once more
export const VIDEO_BITRATE = 20_000_000;
export const STILL_QUALITY = 0.95;

const createCanvas = (width: number, height: number) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    return canvas;
};

const getContext2d = (canvas: HTMLCanvasElement) => {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser cannot draw on a canvas.");

    context.imageSmoothingQuality = "high";

    return context;
};

// Fills the margins black and draws the artwork into its area
const drawFrame = (
    context: CanvasRenderingContext2D,
    layout: ExportLayout,
    source: CanvasImageSource,
) => {
    const { x, y, width, height } = layout.artwork;

    context.fillStyle = "black";
    context.fillRect(0, 0, layout.width, layout.height);
    context.drawImage(source, x, y, width, height);
};

const wait = (duration: number) =>
    new Promise<void>((resolve) =>
        window.setTimeout(resolve, Math.max(duration, 0)),
    );

const toBlob = (canvas: HTMLCanvasElement) =>
    new Promise<Blob>((resolve, reject) =>
        canvas.toBlob(
            (blob) =>
                blob
                    ? resolve(blob)
                    : reject(new Error("Could not encode the image.")),
            "image/jpeg",
            STILL_QUALITY,
        ),
    );

const getLayout = (artwork: ArtworkData) =>
    getExportLayout(parseAspectRatio(artwork.aspectRatio));

// The regular artwork as JPEG in the Instagram format, e.g. for a carousel
export const renderStill = async (artwork: ArtworkData) => {
    const layout = getLayout(artwork);
    const canvas = createCanvas(layout.width, layout.height);

    drawFrame(getContext2d(canvas), layout, await loadImage(artwork.image.src));

    return toBlob(canvas);
};

// Records one loop of the parallax effect as MP4. Every frame is drawn and handed to the
// recorder at its exact moment, so the tab has to stay visible during the recording.
export const recordVideo = async (
    artwork: ArtworkData,
    onProgress: (progress: number) => void,
) => {
    const { parallax } = artwork;
    if (!parallax) throw new Error("This artwork has no parallax effect.");

    const mimeType =
        typeof MediaRecorder === "undefined"
            ? null
            : pickVideoMimeType((type) => MediaRecorder.isTypeSupported(type));
    if (!mimeType) {
        throw new Error("This browser cannot record MP4 videos. Use Chrome.");
    }

    const layout = getLayout(artwork);
    const output = createCanvas(layout.width, layout.height);
    const context = getContext2d(output);
    // Renders the effect in the format of the artwork, so nothing is cropped
    const effect = createCanvas(layout.artwork.width, layout.artwork.height);
    const renderer = createParallaxRenderer(effect);
    if (!renderer) throw new Error("This browser does not support WebGL.");

    const stream = output.captureStream(0);
    const [track] = stream.getVideoTracks() as CanvasCaptureMediaStreamTrack[];

    try {
        renderer.setLayers(await loadLayers(artwork.image.src, parallax));
        renderer.resize(layout.artwork.width, layout.artwork.height);

        const focus = parallax.focus ?? DEFAULT_FOCUS;
        const strength = parallax.strength ?? DEFAULT_STRENGTH;
        const recorder = new MediaRecorder(stream, {
            mimeType,
            videoBitsPerSecond: VIDEO_BITRATE,
        });
        const chunks: Blob[] = [];

        recorder.ondataavailable = (event) => {
            if (event.data.size > 0) chunks.push(event.data);
        };
        const stopped = new Promise<void>((resolve) => {
            recorder.onstop = () => resolve();
        });
        // Not waiting for the start event: with a manually fed canvas stream, Chrome only
        // fires it once the first frame arrives, which would wait forever
        recorder.start();

        // A new random movement for every video
        const getLoopTilt = createLoopMotion();
        const start = performance.now();

        for (let frame = 0; frame < FRAME_COUNT; frame++) {
            // Waits for the moment of this frame, so the timing does not drift
            await wait(start + frame * FRAME_DURATION - performance.now());

            // Full zoom throughout, the image edges stay hidden like on the website
            renderer.render({
                ...getLoopTilt(frame, FRAME_COUNT),
                focus,
                strength,
                zoom: 1,
            });
            // Read in the same task as rendering, before WebGL clears its buffer
            drawFrame(context, layout, effect);
            track.requestFrame();
            onProgress((frame + 1) / FRAME_COUNT);
        }

        // The last frame is shown for its full duration as well
        await wait(start + FRAME_COUNT * FRAME_DURATION - performance.now());
        recorder.stop();
        await stopped;

        return new Blob(chunks, { type: "video/mp4" });
    } finally {
        track.stop();
        renderer.dispose();
    }
};
