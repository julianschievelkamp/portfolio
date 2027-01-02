import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useImageFadeIn } from "hooks/useImageFadeIn/useImageFadeIn";

import Image from "./Image";

// When the image counts as loaded is tested in useImageFadeIn
vi.mock("hooks/useImageFadeIn/useImageFadeIn", () => ({
    useImageFadeIn: vi.fn(),
}));

const markLoaded = vi.fn();

describe("Image", () => {
    beforeEach(() => {
        markLoaded.mockClear();
        vi.mocked(useImageFadeIn).mockReturnValue({
            imageRef: vi.fn(),
            isLoaded: false,
            markLoaded,
        });
    });

    it("renders an image with src and alt", () => {
        render(<Image alt="Abstract painting" src="/art.jpg" />);

        const image = screen.getByRole("img", { name: "Abstract painting" });
        expect(image).toHaveAttribute("src", "/art.jpg");
    });

    it("loads eagerly by default and supports lazy loading", () => {
        const { rerender } = render(<Image alt="Art" src="/a.jpg" />);
        expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");

        rerender(<Image alt="Art" loading="lazy" src="/a.jpg" />);
        expect(screen.getByRole("img")).toHaveAttribute("loading", "lazy");
    });

    it("marks the image as loaded after the load event", () => {
        render(<Image alt="Art" src="/a.jpg" />);

        fireEvent.load(screen.getByRole("img"));

        expect(markLoaded).toHaveBeenCalledTimes(1);
    });

    it("calls onLoad once the image is loaded, even without a load event", () => {
        const onLoad = vi.fn();
        const { rerender } = render(
            <Image alt="Art" src="/a.jpg" onLoad={onLoad} />,
        );
        expect(onLoad).not.toHaveBeenCalled();

        vi.mocked(useImageFadeIn).mockReturnValue({
            imageRef: vi.fn(),
            isLoaded: true,
            markLoaded,
        });
        rerender(<Image alt="Art" src="/a.jpg" onLoad={onLoad} />);

        expect(onLoad).toHaveBeenCalledTimes(1);
    });

    it("covers the image with a fader when fadeInOnLoad is set", () => {
        const { container } = render(
            <Image alt="Art" fadeInOnLoad src="/a.jpg" />,
        );

        expect(
            container.querySelector('[aria-hidden="true"]'),
        ).toBeInTheDocument();
    });

    it("renders no fader without fadeInOnLoad", () => {
        const { container } = render(<Image alt="Art" src="/a.jpg" />);

        expect(
            container.querySelector('[aria-hidden="true"]'),
        ).not.toBeInTheDocument();
    });
});
