import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useImageFadeIn } from "hooks/useImageFadeIn/useImageFadeIn";

import Image from "./Image";

// When the image counts as loaded is tested in useImageFadeIn
vi.mock("hooks/useImageFadeIn/useImageFadeIn", () => ({
    useImageFadeIn: vi.fn(),
}));

const markLoaded = vi.fn();

const mockFadeIn = (isLoaded: boolean) =>
    vi.mocked(useImageFadeIn).mockReturnValue({
        imageRef: vi.fn(),
        isLoaded,
        markLoaded,
    });

// The fader fades out via background-color; jsdom reports "transparent" as rgba(0, 0, 0, 0)
const isFadingOut = (element: Element | null) =>
    element !== null &&
    getComputedStyle(element).backgroundColor === "rgba(0, 0, 0, 0)";

describe("Image", () => {
    beforeEach(() => {
        markLoaded.mockClear();
        mockFadeIn(false);
    });

    it("renders an image with src and alt", () => {
        render(<Image alt="Abstract painting" src="/art.jpg" />);

        const image = screen.getByRole("img", { name: "Abstract painting" });
        expect(image).toHaveAttribute("src", "/art.jpg");
    });

    it("passes srcSet and sizes through and applies width and height as styles", () => {
        render(
            <Image
                alt="Abstract painting"
                height="200px"
                sizes="300px"
                src="/art.jpg"
                srcSet="/art-300.jpg 300w"
                width="300px"
            />,
        );

        const image = screen.getByRole("img");
        expect(image).toHaveAttribute("srcset", "/art-300.jpg 300w");
        expect(image).toHaveAttribute("sizes", "300px");
        expect(image).toHaveStyle({ width: "300px", height: "200px" });
    });

    it("loads eagerly by default and supports lazy loading", () => {
        const { rerender } = render(<Image alt="Art" src="/a.jpg" />);
        expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");

        rerender(<Image alt="Art" loading="lazy" src="/a.jpg" />);
        expect(screen.getByRole("img")).toHaveAttribute("loading", "lazy");
    });

    it("decodes synchronously by default and supports other decoding modes", () => {
        const { rerender } = render(<Image alt="Art" src="/a.jpg" />);
        expect(screen.getByRole("img")).toHaveAttribute("decoding", "sync");

        rerender(<Image alt="Art" decoding="async" src="/a.jpg" />);
        expect(screen.getByRole("img")).toHaveAttribute("decoding", "async");
    });

    it("passes fetchPriority through", () => {
        render(<Image alt="Art" fetchPriority="high" src="/a.jpg" />);

        expect(screen.getByRole("img")).toHaveAttribute(
            "fetchpriority",
            "high",
        );
    });

    it("passes the src to the fade-in hook", () => {
        render(<Image alt="Art" src="/a.jpg" />);

        expect(useImageFadeIn).toHaveBeenCalledWith("/a.jpg");
    });

    it("marks the image as loaded and calls onLoad after the load event", () => {
        const onLoad = vi.fn();
        render(<Image alt="Art" src="/a.jpg" onLoad={onLoad} />);

        fireEvent.load(screen.getByRole("img"));

        expect(markLoaded).toHaveBeenCalledTimes(1);
        expect(onLoad).toHaveBeenCalledTimes(1);
    });

    it("calls onError after the error event", () => {
        const onError = vi.fn();
        render(<Image alt="Art" src="/a.jpg" onError={onError} />);

        fireEvent.error(screen.getByRole("img"));

        expect(onError).toHaveBeenCalledTimes(1);
    });

    it("covers the image with a fader while it is loading when fadeInOnLoad is set", () => {
        const { container } = render(
            <Image alt="Art" fadeInOnLoad src="/a.jpg" />,
        );
        const fader = container.querySelector('[aria-hidden="true"]');

        expect(fader).toBeInTheDocument();
        expect(isFadingOut(fader)).toBe(false);
    });

    it("fades the fader out once the image is loaded", () => {
        mockFadeIn(true);
        const { container } = render(
            <Image alt="Art" fadeInOnLoad src="/a.jpg" />,
        );

        expect(
            isFadingOut(container.querySelector('[aria-hidden="true"]')),
        ).toBe(true);
    });

    it("renders no fader without fadeInOnLoad", () => {
        const { container } = render(<Image alt="Art" src="/a.jpg" />);

        expect(
            container.querySelector('[aria-hidden="true"]'),
        ).not.toBeInTheDocument();
    });
});
