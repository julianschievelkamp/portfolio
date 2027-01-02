import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ParallaxData } from "data/artworkData/artworkData";
import { createParallaxRenderer } from "utils/parallaxRenderer/parallaxRenderer";

import {
    getCanvasPixelRatio,
    getPointerTilt,
    useParallaxEffect,
    ZOOM_DURATION,
} from "./useParallaxEffect";

vi.mock("utils/parallaxRenderer/parallaxRenderer", () => ({
    createParallaxRenderer: vi.fn(),
}));

const renderer = {
    dispose: vi.fn(),
    render: vi.fn(),
    resize: vi.fn(),
    setLayers: vi.fn(),
};

const single: ParallaxData = { kind: "single", depthMap: "/depth.png" };
const layers: ParallaxData = {
    kind: "layers",
    background: "/back.jpg",
    backgroundDepthMap: "/back-depth.png",
    foreground: "/front.png",
    foregroundDepthMap: "/front-depth.png",
};

// Callback of the most recently created ResizeObserver
let resize = () => {};

// Images "load" immediately, unless their source contains "broken"
class FakeImage {
    decoding = "";
    onerror: (() => void) | null = null;
    onload: (() => void) | null = null;

    set src(value: string) {
        queueMicrotask(() =>
            value.includes("broken") ? this.onerror?.() : this.onload?.(),
        );
    }
}

// Animation frames are collected and only run on request, with a chosen time
let frames: FrameRequestCallback[] = [];

const runFrame = (time: number) =>
    act(() => {
        const queue = frames;
        frames = [];
        queue.forEach((callback) => callback(time));
    });

const lastZoom = () => renderer.render.mock.lastCall?.[0].zoom;

const mount = (
    parallax: ParallaxData,
    isActive = true,
    image = "/image.jpg",
) => {
    const hook = renderHook(
        ({ active }: { active: boolean }) =>
            useParallaxEffect(image, parallax, active),
        { initialProps: { active: isActive } },
    );
    const canvas = document.createElement("canvas");
    let detach: (() => void) | void;
    act(() => {
        detach = hook.result.current.canvasRef(canvas);
    });

    return {
        ...hook,
        detach: () => act(() => detach?.()),
        setActive: (active: boolean) => hook.rerender({ active }),
    };
};

describe("useParallaxEffect", () => {
    beforeEach(() => {
        vi.mocked(createParallaxRenderer).mockReturnValue(renderer);
        vi.stubGlobal("WebGLRenderingContext", class {});
        vi.stubGlobal("Image", FakeImage);
        vi.stubGlobal(
            "ResizeObserver",
            class {
                constructor(callback: () => void) {
                    resize = callback;
                }
                observe() {}
                disconnect() {}
            },
        );
        frames = [];
        vi.stubGlobal(
            "requestAnimationFrame",
            vi.fn((callback: FrameRequestCallback) => frames.push(callback)),
        );
        vi.stubGlobal("cancelAnimationFrame", vi.fn());
        vi.mocked(createParallaxRenderer).mockClear();
        Object.values(renderer).forEach((mock) => mock.mockClear());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("loads image and depth map and becomes ready", async () => {
        const { result } = mount(single);

        await waitFor(() => expect(result.current.isReady).toBe(true));
        expect(renderer.setLayers).toHaveBeenCalledWith([
            expect.objectContaining({ image: expect.any(FakeImage) }),
        ]);
    });

    it("passes background and foreground as two layers", async () => {
        const { result } = mount(layers);

        await waitFor(() => expect(result.current.isReady).toBe(true));
        expect(renderer.setLayers.mock.lastCall?.[0]).toHaveLength(2);
    });

    it("stays hidden if an image fails to load", async () => {
        const { result } = mount(single, true, "/broken.jpg");

        await act(() => Promise.resolve());
        expect(result.current.isReady).toBe(false);
        expect(renderer.setLayers).not.toHaveBeenCalled();
    });

    it("loads nothing while inactive", async () => {
        const { result } = mount(single, false);

        await act(() => Promise.resolve());
        expect(renderer.setLayers).not.toHaveBeenCalled();
        expect(result.current.isReady).toBe(false);
    });

    it("zooms in when it starts", async () => {
        const { result } = mount(single);
        await waitFor(() => expect(result.current.isReady).toBe(true));

        runFrame(0);
        expect(lastZoom()).toBe(0);

        runFrame(ZOOM_DURATION / 2);
        expect(lastZoom()).toBeGreaterThan(0);
        expect(lastZoom()).toBeLessThan(1);

        runFrame(ZOOM_DURATION);
        expect(lastZoom()).toBe(1);
    });

    it("zooms out when deactivated and only then hides, unshifted", async () => {
        const { result, setActive } = mount(single);
        await waitFor(() => expect(result.current.isReady).toBe(true));
        runFrame(0);
        runFrame(ZOOM_DURATION);

        // The zoom-out starts with the first frame after deactivating
        const zoomOutStart = ZOOM_DURATION + 100;
        setActive(false);
        runFrame(zoomOutStart);
        runFrame(zoomOutStart + ZOOM_DURATION / 2);
        expect(lastZoom()).toBeGreaterThan(0);
        expect(lastZoom()).toBeLessThan(1);
        expect(result.current.isReady).toBe(true);

        runFrame(zoomOutStart + ZOOM_DURATION);
        const { x, y, zoom } = renderer.render.mock.lastCall?.[0] ?? {};
        expect(zoom).toBe(0);
        // Unshifted, so it matches the regular image underneath
        expect(Math.abs(x)).toBe(0);
        expect(Math.abs(y)).toBe(0);
        expect(result.current.isReady).toBe(false);
        expect(frames).toHaveLength(0);
    });

    it("starts again without reloading when reactivated", async () => {
        const { result, setActive } = mount(single);
        await waitFor(() => expect(result.current.isReady).toBe(true));
        runFrame(0);
        setActive(false);
        runFrame(0);
        runFrame(ZOOM_DURATION);
        expect(result.current.isReady).toBe(false);

        setActive(true);

        expect(result.current.isReady).toBe(true);
        expect(frames).toHaveLength(1);
        expect(renderer.setLayers).toHaveBeenCalledTimes(1);
    });

    it("redraws right away after a resize, so the cleared canvas never shows", async () => {
        const { result } = mount(single);
        await waitFor(() => expect(result.current.isReady).toBe(true));
        renderer.render.mockClear();

        resize();

        expect(renderer.resize).toHaveBeenCalled();
        expect(renderer.render).toHaveBeenCalledTimes(1);
    });

    it("cleans up the renderer when the canvas is removed", async () => {
        const { detach, result } = mount(single);
        await waitFor(() => expect(result.current.isReady).toBe(true));

        detach();

        expect(renderer.dispose).toHaveBeenCalled();
        expect(result.current.isReady).toBe(false);
    });
});

describe("getPointerTilt", () => {
    const rect = { left: 300, top: 100, width: 400, height: 600 };
    const viewport = { width: 1000, height: 800 };

    it("is centered when the mouse is over the image center", () => {
        expect(getPointerTilt(500, 400, rect, viewport)).toEqual({
            x: 0,
            y: 0,
        });
    });

    it("reaches the full movement at the window edges", () => {
        expect(getPointerTilt(0, 0, rect, viewport)).toEqual({ x: -1, y: -1 });
        expect(getPointerTilt(1000, 800, rect, viewport)).toEqual({
            x: 1,
            y: 1,
        });
    });

    it("also responds to the mouse outside of the image", () => {
        const { x } = getPointerTilt(850, 400, rect, viewport);

        expect(x).toBeCloseTo(0.7);
    });
});

describe("getCanvasPixelRatio", () => {
    // Portrait image 2000 × 3000 in a canvas of 400 × 600 CSS pixels: 5 image pixels each
    const base = {
        canvasSize: { width: 400, height: 600 },
        devicePixelRatio: 2,
        imageSize: { width: 2000, height: 3000 },
        pinchScale: 1,
    };

    it("uses the display density, capped at 2, without pinch zoom", () => {
        expect(getCanvasPixelRatio(base)).toBe(2);
        expect(getCanvasPixelRatio({ ...base, devicePixelRatio: 3 })).toBe(3);
        expect(
            getCanvasPixelRatio({
                ...base,
                devicePixelRatio: 3,
                imageSize: null,
            }),
        ).toBe(2);
    });

    it("follows the pinch zoom", () => {
        expect(getCanvasPixelRatio({ ...base, pinchScale: 2 })).toBe(4);
    });

    it("stops at the native image resolution", () => {
        expect(getCanvasPixelRatio({ ...base, pinchScale: 4 })).toBe(5);
    });

    it("never renders below the display density, even for small images", () => {
        expect(
            getCanvasPixelRatio({
                ...base,
                imageSize: { width: 200, height: 300 },
                pinchScale: 3,
            }),
        ).toBe(2);
    });

    it("limits the total number of canvas pixels", () => {
        const ratio = getCanvasPixelRatio({
            ...base,
            imageSize: { width: 8000, height: 12000 },
            pinchScale: 10,
        });

        expect(400 * ratio * 600 * ratio).toBeCloseTo(8_000_000);
    });
});
