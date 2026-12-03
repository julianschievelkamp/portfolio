import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useImageFadeIn } from "./useImageFadeIn";

// jsdom does not load images, so "complete" is set per test
const createImage = (complete: boolean) => {
    const image = document.createElement("img");
    Object.defineProperty(image, "complete", { value: complete });

    return image;
};

const renderFadeIn = (src = "/a.jpg") =>
    renderHook((props) => useImageFadeIn(props.src), {
        initialProps: { src },
    });

describe("useImageFadeIn", () => {
    it("is loaded after markLoaded", () => {
        const { result } = renderFadeIn();

        act(() => result.current.markLoaded());

        expect(result.current.isLoaded).toBe(true);
    });

    it("detects an image that was already loaded before hydration", () => {
        const { result } = renderFadeIn();

        act(() => {
            result.current.imageRef(createImage(true));
        });

        expect(result.current.isLoaded).toBe(true);
    });

    it("waits for the load event of an image that is still loading", () => {
        const { result } = renderFadeIn();
        const image = createImage(false);

        act(() => {
            result.current.imageRef(image);
        });
        expect(result.current.isLoaded).toBe(false);

        act(() => {
            image.dispatchEvent(new Event("load"));
        });
        expect(result.current.isLoaded).toBe(true);
    });

    it("stops listening once the ref is cleaned up", () => {
        const { result } = renderFadeIn();
        const image = createImage(false);

        act(() => {
            const cleanup = result.current.imageRef(image);
            cleanup?.();
            image.dispatchEvent(new Event("load"));
        });

        expect(result.current.isLoaded).toBe(false);
    });

    it("is no longer loaded when the src changes", () => {
        const { result, rerender } = renderFadeIn("/a.jpg");
        act(() => result.current.markLoaded());

        rerender({ src: "/b.jpg" });

        expect(result.current.isLoaded).toBe(false);
    });
});
