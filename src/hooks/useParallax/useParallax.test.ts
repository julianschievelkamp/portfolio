import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ParallaxData } from "data/portfolioData";
import { createParallaxRenderer } from "utils/parallaxRenderer/parallaxRenderer";

import { getPointerTilt, getSizeBoost, useParallax } from "./useParallax";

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

const mount = (
    parallax: ParallaxData,
    isActive = true,
    image = "/image.jpg",
) => {
    const hook = renderHook(() => useParallax(image, parallax, isActive));
    const canvas = document.createElement("canvas");
    let detach: (() => void) | void;
    act(() => {
        detach = hook.result.current.canvasRef(canvas);
    });

    return { ...hook, detach: () => act(() => detach?.()) };
};

describe("useParallax", () => {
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
        vi.stubGlobal(
            "requestAnimationFrame",
            vi.fn(() => 1),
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

    it("does nothing while inactive", () => {
        const { result } = mount(single, false);

        expect(createParallaxRenderer).not.toHaveBeenCalled();
        expect(result.current.isReady).toBe(false);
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

describe("getSizeBoost", () => {
    it("leaves images shown at full height unchanged", () => {
        expect(getSizeBoost(800)).toBe(1);
    });

    it("strengthens the effect for lower images, up to a limit", () => {
        expect(getSizeBoost(480)).toBeCloseTo(1.25);
        expect(getSizeBoost(300)).toBe(1.5);
    });
});
