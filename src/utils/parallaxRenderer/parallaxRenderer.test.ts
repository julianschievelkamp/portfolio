import { describe, expect, it, vi } from "vitest";

import { createParallaxRenderer } from "./parallaxRenderer";

// Minimal stand-in for WebGL: constants are numbers, every method returns an empty object
const createFakeGl = () => {
    const calls = {
        drawArrays: vi.fn(),
        enable: vi.fn(),
        shaderSource: vi.fn(),
        texImage2D: vi.fn(),
        viewport: vi.fn(),
    };

    const gl = new Proxy(calls, {
        get: (target, property) => {
            if (typeof property !== "string") return undefined;
            if (property in target) {
                return target[property as keyof typeof calls];
            }
            if (property === "getParameter") return () => 4096;
            if (property === "getProgramParameter") return () => true;
            if (/^[A-Z0-9_]+$/.test(property)) return 1;

            return () => ({});
        },
    });

    return { calls, gl };
};

const createCanvas = (gl: unknown) => {
    const canvas = document.createElement("canvas");
    vi.spyOn(canvas, "getContext").mockReturnValue(gl as WebGLRenderingContext);

    return canvas;
};

const getFragmentShader = (shaderSource: ReturnType<typeof vi.fn>) =>
    String(shaderSource.mock.calls[1]?.[1]);

const image = (width = 300, height = 150) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    return canvas;
};

// Fake WebGL that records all uniform2f calls
const createRecordingCanvas = () => {
    const { gl } = createFakeGl();
    const uniform2f = vi.fn();
    const canvas = createCanvas(
        new Proxy(gl, {
            get: (target, property) =>
                property === "uniform2f"
                    ? uniform2f
                    : Reflect.get(target, property),
        }),
    );

    return { canvas, uniform2f };
};

describe("createParallaxRenderer", () => {
    it("returns null without WebGL support", () => {
        expect(createParallaxRenderer(createCanvas(null))).toBeNull();
    });

    it("draws nothing before layers are set", () => {
        const { calls, gl } = createFakeGl();
        const renderer = createParallaxRenderer(createCanvas(gl));

        renderer?.render({ focus: 0.5, strength: 0.03, x: 0, y: 0, zoom: 1 });

        expect(calls.drawArrays).not.toHaveBeenCalled();
    });

    it("uploads image and depth map and draws one pass per layer", () => {
        const { calls, gl } = createFakeGl();
        const renderer = createParallaxRenderer(createCanvas(gl));

        renderer?.setLayers([
            { image: image(), depth: image() },
            { image: image(), depth: image() },
        ]);
        renderer?.render({
            focus: 0.5,
            strength: 0.03,
            x: 0.2,
            y: -0.4,
            zoom: 1,
        });

        expect(calls.texImage2D).toHaveBeenCalledTimes(4);
        expect(calls.drawArrays).toHaveBeenCalledTimes(2);
        // Only the foreground layer is blended over the background
        expect(calls.enable).toHaveBeenCalledTimes(1);
    });

    it("uses high float precision where the device supports it", () => {
        const { calls, gl } = createFakeGl();
        createParallaxRenderer(createCanvas(gl));

        const fragmentShader = getFragmentShader(calls.shaderSource);
        expect(fragmentShader).toContain("#ifdef GL_FRAGMENT_PRECISION_HIGH");
        expect(fragmentShader).toContain("precision highp float");
    });

    it("sets canvas size and viewport on resize", () => {
        const { calls, gl } = createFakeGl();
        const canvas = createCanvas(gl);
        const renderer = createParallaxRenderer(canvas);

        renderer?.resize(640.4, 480);

        expect(canvas.width).toBe(640);
        expect(canvas.height).toBe(480);
        expect(calls.viewport).toHaveBeenCalledWith(0, 0, 640, 480);
    });

    it("pauses after losing the WebGL context and recovers afterwards", () => {
        const { calls, gl } = createFakeGl();
        const canvas = createCanvas(gl);
        const renderer = createParallaxRenderer(canvas);
        renderer?.setLayers([{ image: image(), depth: image() }]);

        canvas.dispatchEvent(new Event("webglcontextlost"));
        renderer?.render({ focus: 0.5, strength: 0.03, x: 0, y: 0, zoom: 1 });
        expect(calls.drawArrays).not.toHaveBeenCalled();

        canvas.dispatchEvent(new Event("webglcontextrestored"));
        renderer?.render({ focus: 0.5, strength: 0.03, x: 0, y: 0, zoom: 1 });
        expect(calls.drawArrays).toHaveBeenCalledTimes(1);
    });

    it("shifts both axes by the same number of pixels", () => {
        const { canvas, uniform2f } = createRecordingCanvas();
        const renderer = createParallaxRenderer(canvas);
        // Portrait format 2:3 in a canvas of the same format
        renderer?.setLayers([{ image: image(400, 600), depth: image() }]);
        renderer?.resize(400, 600);

        renderer?.render({ focus: 0.5, strength: 0.03, x: 1, y: 1, zoom: 1 });

        const [, offsetX, offsetY] = uniform2f.mock.lastCall ?? [];
        // In texture coordinates: 0.045 of the width equals 0.03 of the height
        expect(-offsetX * 400).toBeCloseTo(offsetY * 600);
    });

    it("spaces the filter samples by the size of one canvas pixel", () => {
        const { canvas, uniform2f } = createRecordingCanvas();
        const renderer = createParallaxRenderer(canvas);
        renderer?.setLayers([{ image: image(400, 600), depth: image() }]);
        renderer?.resize(200, 300);

        // Without zoom, the whole image fills the canvas
        renderer?.render({ focus: 0.5, strength: 0.03, x: 0, y: 0, zoom: 0 });

        const [, pixelX, pixelY] = uniform2f.mock.calls[1];
        expect(pixelX).toBeCloseTo(1 / 200);
        expect(pixelY).toBeCloseTo(1 / 300);
    });

    it("crops instead of distorting when the canvas has another format", () => {
        const { canvas, uniform2f } = createRecordingCanvas();
        const renderer = createParallaxRenderer(canvas);
        // Portrait image 2:3 in a square canvas: only 2/3 of its height is visible
        renderer?.setLayers([{ image: image(400, 600), depth: image() }]);
        renderer?.resize(400, 400);

        renderer?.render({ focus: 0.5, strength: 0.03, x: 0, y: 0, zoom: 1 });

        const [, coverX, coverY] = uniform2f.mock.calls[0];
        expect(coverX).toBe(1);
        expect(coverY).toBeCloseTo(2 / 3);
    });
});
