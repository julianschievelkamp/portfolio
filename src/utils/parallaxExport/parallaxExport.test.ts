import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ArtworkData } from "data/artworkData";
import { loadImage, loadLayers } from "utils/parallaxLayers/parallaxLayers";
import { createParallaxRenderer } from "utils/parallaxRenderer/parallaxRenderer";

import { FRAME_COUNT, recordVideo, renderStill } from "./parallaxExport";

vi.mock("utils/parallaxRenderer/parallaxRenderer", () => ({
    createParallaxRenderer: vi.fn(),
}));

vi.mock("utils/parallaxLayers/parallaxLayers", async (importOriginal) => ({
    ...(await importOriginal<
        typeof import("utils/parallaxLayers/parallaxLayers")
    >()),
    loadImage: vi.fn(),
    loadLayers: vi.fn(),
}));

const artwork: ArtworkData = {
    alt: "Test artwork",
    aspectRatio: "2/3",
    image: { src: "/image.jpg", srcSet: "/image.jpg 1200w" },
    parallax: {
        kind: "single",
        depthMap: "/depth.png",
        focus: 0.8,
        strength: 0.02,
    },
    title: "TEST",
    type: "analog photograph",
    year: "2020",
};

const renderer = {
    dispose: vi.fn(),
    render: vi.fn(),
    resize: vi.fn(),
    setLayers: vi.fn(),
};

const context = {
    drawImage: vi.fn(),
    fillRect: vi.fn(),
    fillStyle: "",
    imageSmoothingQuality: "low",
};

const track = { requestFrame: vi.fn(), stop: vi.fn() };

// Records the requested frames as chunks, starts and stops asynchronously like a browser
class FakeMediaRecorder {
    static isTypeSupported = vi.fn(() => true);
    static last: FakeMediaRecorder | null = null;

    ondataavailable: ((event: { data: Blob }) => void) | null = null;
    onstart: (() => void) | null = null;
    onstop: (() => void) | null = null;
    options: MediaRecorderOptions;

    constructor(_stream: MediaStream, options: MediaRecorderOptions) {
        this.options = options;
        FakeMediaRecorder.last = this;
    }

    start() {
        queueMicrotask(() => this.onstart?.());
    }

    stop() {
        queueMicrotask(() => {
            this.ondataavailable?.({ data: new Blob(["video"]) });
            this.onstop?.();
        });
    }
}

describe("parallaxExport", () => {
    beforeEach(() => {
        vi.useFakeTimers({ toFake: ["setTimeout", "performance"] });
        vi.mocked(createParallaxRenderer).mockReturnValue(renderer);
        vi.mocked(loadLayers).mockResolvedValue([]);
        vi.mocked(loadImage).mockResolvedValue(new Image());
        vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
            context as unknown as CanvasRenderingContext2D,
        );
        vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(
            (callback) => callback(new Blob(["image"])),
        );
        HTMLCanvasElement.prototype.captureStream = vi.fn(
            () =>
                ({
                    getVideoTracks: () => [track],
                }) as unknown as MediaStream,
        );
        FakeMediaRecorder.isTypeSupported.mockReturnValue(true);
        vi.stubGlobal("MediaRecorder", FakeMediaRecorder);
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
        vi.clearAllMocks();
    });

    describe("renderStill", () => {
        it("draws the artwork between white margins as JPEG", async () => {
            const blob = await renderStill(artwork);

            expect(loadImage).toHaveBeenCalledWith("/image.jpg");
            expect(context.fillStyle).toBe("black");
            expect(context.fillRect).toHaveBeenCalledWith(0, 0, 1080, 1440);
            expect(context.drawImage).toHaveBeenCalledWith(
                expect.anything(),
                60,
                0,
                960,
                1440,
            );
            expect(HTMLCanvasElement.prototype.toBlob).toHaveBeenCalledWith(
                expect.any(Function),
                "image/jpeg",
                0.95,
            );
            expect(blob).toBeInstanceOf(Blob);
        });
    });

    describe("recordVideo", () => {
        it("records one full loop at full zoom with the artwork settings", async () => {
            const onProgress = vi.fn();
            const result = recordVideo(artwork, onProgress);

            await vi.runAllTimersAsync();
            const blob = await result;

            expect(renderer.resize).toHaveBeenCalledWith(960, 1440);
            expect(renderer.render).toHaveBeenCalledTimes(FRAME_COUNT);
            expect(renderer.render).toHaveBeenCalledWith(
                expect.objectContaining({
                    focus: 0.8,
                    strength: 0.02,
                    zoom: 1,
                }),
            );
            expect(track.requestFrame).toHaveBeenCalledTimes(FRAME_COUNT);
            expect(onProgress).toHaveBeenLastCalledWith(1);
            expect(FakeMediaRecorder.last?.options).toEqual({
                mimeType: "video/mp4;codecs=avc1.640028",
                videoBitsPerSecond: 20_000_000,
            });
            expect(blob.type).toBe("video/mp4");
            expect(blob.size).toBeGreaterThan(0);
            expect(renderer.dispose).toHaveBeenCalled();
            expect(track.stop).toHaveBeenCalled();
        });

        it("starts and ends the loop on the same viewing direction", async () => {
            const result = recordVideo(artwork, vi.fn());

            await vi.runAllTimersAsync();
            await result;

            const first = renderer.render.mock.calls[0][0];
            const last = renderer.render.mock.calls[FRAME_COUNT - 1][0];
            // The frame after the last one would equal the first: close, but not identical
            expect(last).not.toEqual(first);
            expect(last.x).toBeCloseTo(first.x, 1);
            expect(last.y).toBeCloseTo(first.y, 1);
        });

        it("fails without MP4 support", async () => {
            FakeMediaRecorder.isTypeSupported.mockReturnValue(false);

            await expect(recordVideo(artwork, vi.fn())).rejects.toThrow(
                "cannot record MP4",
            );
        });

        it("fails for artworks without parallax effect", async () => {
            await expect(
                recordVideo({ ...artwork, parallax: undefined }, vi.fn()),
            ).rejects.toThrow("no parallax effect");
        });

        it("releases the renderer when the images cannot be loaded", async () => {
            vi.mocked(loadLayers).mockRejectedValue(new Error("Not found"));

            await expect(recordVideo(artwork, vi.fn())).rejects.toThrow(
                "Not found",
            );
            expect(renderer.dispose).toHaveBeenCalled();
            expect(track.stop).toHaveBeenCalled();
        });
    });
});
