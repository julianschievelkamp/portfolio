import { useCallback, useEffect, useRef, useState } from "react";

import type { ParallaxData } from "data/portfolioData";
import {
    createParallaxRenderer,
    type ParallaxLayer,
} from "utils/parallaxRenderer/parallaxRenderer";
import { subscribeToTilt, type Tilt } from "utils/deviceTilt/deviceTilt";

export const DEFAULT_FOCUS = 0.5;
export const DEFAULT_STRENGTH = 0.025;

// Without mouse or tilt input for this long, the image drifts slowly on its own
const IDLE_DELAY = 1500;
// Share of the remaining distance covered per frame, smooths the movement
const SMOOTHING = 0.08;
// Images shown lower than this (in CSS pixels, typical on phones) get a proportionally
// stronger shift, so the movement looks the same as on large screens
const REFERENCE_HEIGHT = 600;
// Upper limit for that boost, more would make the edges of the depth map visible
const MAX_SIZE_BOOST = 1.5;
// Duration of the soft transition whenever the image switches between following the
// input and drifting on its own, e.g. when the mouse leaves or enters the browser window
const TRANSITION_DURATION = 1000;
// Duration of the zoom when the effect starts and, reversed, when it ends
const ZOOM_DURATION = 1000;
// Sharper rendering on high-density displays, capped for performance
const MAX_PIXEL_RATIO = 2;

const CENTER: Tilt = { x: 0, y: 0 };

const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.decoding = "async";
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error(`Could not load ${src}`));
        image.src = src;
    });

const loadLayers = async (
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

const clamp = (value: number, min: number, max: number) =>
    Math.min(Math.max(value, min), max);

// Mouse position relative to the image center. The whole window is the control range:
// the window edges correspond to the full movement.
export const getPointerTilt = (
    clientX: number,
    clientY: number,
    rect: Pick<DOMRect, "left" | "top" | "width" | "height">,
    viewport: { width: number; height: number },
): Tilt => {
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    // Distance from the image center to the window edge on the side of the pointer
    const reachX = clientX < centerX ? centerX : viewport.width - centerX;
    const reachY = clientY < centerY ? centerY : viewport.height - centerY;

    return {
        x: clamp((clientX - centerX) / Math.max(reachX, 1), -1, 1),
        y: clamp((clientY - centerY) / Math.max(reachY, 1), -1, 1),
    };
};

// Factor for the strength depending on the displayed height of the image
export const getSizeBoost = (height: number) => {
    if (height <= 0) return 1;

    return clamp(REFERENCE_HEIGHT / height, 1, MAX_SIZE_BOOST);
};

// Eases out, so it settles softly
const easeOut = (progress: number) => 1 - (1 - progress) ** 3;

const mix = (from: Tilt, to: Tilt, amount: number): Tilt => ({
    x: from.x + (to.x - from.x) * amount,
    y: from.y + (to.y - from.y) * amount,
});

const getIdleDrift = (time: number): Tilt => ({
    x: Math.sin(time * 0.0006) * 0.6,
    y: Math.cos(time * 0.00045) * 0.35,
});

// Renders the parallax effect into the canvas. Follows the mouse on desktop and the tilt
// sensor on phones. Callback ref, since everything is set up and cleaned up with the canvas.
// Activating zooms the effect in, deactivating (e.g. closing the popup) zooms it out again.
// Only then does it stop, so the canvas matches the regular image exactly at that moment.
export const useParallax = (
    image: string,
    parallax: ParallaxData,
    isActive: boolean,
) => {
    const [isReady, setIsReady] = useState(false);
    const isActiveRef = useRef(isActive);
    const setActiveRef = useRef<((isActive: boolean) => void) | null>(null);

    useEffect(() => {
        isActiveRef.current = isActive;
        setActiveRef.current?.(isActive);
    }, [isActive]);

    const canvasRef = useCallback(
        (canvas: HTMLCanvasElement | null) => {
            // jsdom and very old browsers know no WebGL
            if (!canvas || typeof WebGLRenderingContext === "undefined") return;

            const renderer = createParallaxRenderer(canvas);
            if (!renderer) return;

            const focus = parallax.focus ?? DEFAULT_FOCUS;
            const baseStrength = parallax.strength ?? DEFAULT_STRENGTH;
            const prefersReducedMotion =
                window.matchMedia?.("(prefers-reduced-motion: reduce)")
                    .matches ?? false;

            let isDisposed = false;
            let isOn = false;
            let loading: "idle" | "loading" | "loaded" | "failed" = "idle";
            let frame = 0;
            let target = CENTER;
            let current = CENTER;
            let lastInput = -Infinity;
            let hasPointer = false;
            let sizeBoost = 1;
            let unsubscribeTilt: (() => void) | null = null;
            // Zoom from 0 (matches the regular image) to 1 (full effect)
            let zoom = 0;
            let zoomFrom = 0;
            let zoomTo = 0;
            let zoomStart: number | null = null;
            // What the image currently does and where the last switch started
            let mode: "follow" | "drift" | null = null;
            let transition = { from: CENTER, time: 0 };
            let lastGoal = CENTER;

            const handleTilt = (tilt: Tilt) => {
                target = tilt;
                lastInput = performance.now();
            };

            // Listens on the whole window, so the image also follows the mouse outside of it
            const handlePointerMove = (event: PointerEvent) => {
                if (event.pointerType === "touch") return;

                hasPointer = true;
                target = getPointerTilt(
                    event.clientX,
                    event.clientY,
                    canvas.getBoundingClientRect(),
                    { width: window.innerWidth, height: window.innerHeight },
                );
            };

            // The mouse left the browser window: the image drifts on its own again
            const handlePointerOut = (event: PointerEvent) => {
                if (event.relatedTarget === null) hasPointer = false;
            };

            const getGoal = (time: number) => {
                const now = performance.now();

                // Follows the mouse (which keeps its position) or the tilt sensor (which
                // reports continuously, also during pinch zoom), or drifts on its own
                const nextMode =
                    hasPointer || now - lastInput < IDLE_DELAY
                        ? "follow"
                        : "drift";

                // Every switch glides from the current position instead of jumping
                if (nextMode !== mode) {
                    mode = nextMode;
                    transition = { from: lastGoal, time: now };
                }

                const modeGoal =
                    mode === "follow"
                        ? target
                        : prefersReducedMotion
                          ? CENTER
                          : getIdleDrift(time);
                const progress = Math.min(
                    (now - transition.time) / TRANSITION_DURATION,
                    1,
                );

                lastGoal = mix(transition.from, modeGoal, easeOut(progress));

                return lastGoal;
            };

            // Draws the current state without advancing the animation. The movement
            // grows and shrinks with the zoom, so at zoom 0 the image is not shifted.
            const draw = () => {
                renderer.render({
                    x: current.x * zoom,
                    y: current.y * zoom,
                    focus,
                    strength: baseStrength * sizeBoost,
                    zoom,
                });
            };

            const zoomTowards = (value: number) => {
                zoomFrom = zoom;
                zoomTo = value;
                zoomStart = null;
            };

            const stop = () => {
                cancelAnimationFrame(frame);
                frame = 0;
                window.removeEventListener("pointermove", handlePointerMove);
                window.removeEventListener("pointerout", handlePointerOut);
                unsubscribeTilt?.();
                unsubscribeTilt = null;
            };

            const tick = (time: number) => {
                zoomStart ??= time;
                const zoomProgress = Math.min(
                    (time - zoomStart) / ZOOM_DURATION,
                    1,
                );
                zoom = zoomFrom + (zoomTo - zoomFrom) * easeOut(zoomProgress);

                const goal = getGoal(time);
                current = {
                    x: current.x + (goal.x - current.x) * SMOOTHING,
                    y: current.y + (goal.y - current.y) * SMOOTHING,
                };
                draw();

                // Zoomed out completely: the canvas now matches the image and can hide
                if (!isOn && zoomProgress >= 1) {
                    stop();
                    setIsReady(false);
                    return;
                }

                frame = requestAnimationFrame(tick);
            };

            const run = () => {
                zoomTowards(1);

                if (!frame) {
                    window.addEventListener("pointermove", handlePointerMove);
                    window.addEventListener("pointerout", handlePointerOut);
                    unsubscribeTilt = subscribeToTilt(handleTilt);
                    frame = requestAnimationFrame(tick);
                }

                setIsReady(true);
            };

            const setActive = (nextIsOn: boolean) => {
                if (nextIsOn === isOn) return;
                isOn = nextIsOn;

                if (!isOn) {
                    if (frame) zoomTowards(0);
                    return;
                }
                if (loading === "loaded") {
                    run();
                    return;
                }
                if (loading !== "idle") return;

                // Loads only once it is first shown, then keeps the textures
                loading = "loading";
                loadLayers(image, parallax)
                    .then((layers) => {
                        if (isDisposed) return;

                        renderer.setLayers(layers);
                        loading = "loaded";
                        if (isOn) run();
                    })
                    .catch(() => {
                        // The canvas stays hidden and the regular image remains visible
                        loading = "failed";
                    });
            };

            const resizeObserver = new ResizeObserver(() => {
                const ratio = Math.min(
                    window.devicePixelRatio || 1,
                    MAX_PIXEL_RATIO,
                );
                renderer.resize(
                    canvas.clientWidth * ratio,
                    canvas.clientHeight * ratio,
                );
                sizeBoost = getSizeBoost(canvas.clientHeight);
                // Changing the canvas size clears it. Resize observers run after the
                // animation frame, so without drawing right away a black frame would be shown.
                draw();
            });

            resizeObserver.observe(canvas);
            setActiveRef.current = setActive;
            setActive(isActiveRef.current);

            return () => {
                isDisposed = true;
                stop();
                resizeObserver.disconnect();
                renderer.dispose();
                setActiveRef.current = null;
                setIsReady(false);
            };
        },
        [image, parallax],
    );

    return { canvasRef, isReady };
};
