import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ParallaxData } from "data/portfolioData";
import { useParallax } from "hooks/useParallax/useParallax";

import Parallax from "./Parallax";

vi.mock("hooks/useParallax/useParallax", () => ({
    useParallax: vi.fn(),
}));

const parallax: ParallaxData = { kind: "single", depthMap: "/depth.png" };

const renderParallax = (isReady: boolean) => {
    vi.mocked(useParallax).mockReturnValue({ canvasRef: vi.fn(), isReady });

    return render(<Parallax image="/image.jpg" isActive parallax={parallax} />);
};

describe("Parallax", () => {
    it("renders a canvas hidden from assistive technology", () => {
        const { container } = renderParallax(true);

        expect(container.querySelector("canvas")).toHaveAttribute(
            "aria-hidden",
            "true",
        );
    });

    it("keeps the canvas invisible until it is ready", () => {
        const { container } = renderParallax(false);

        expect(container.querySelector("canvas")).toHaveStyle({ opacity: "0" });
    });

    it("passes image, parallax data and activity to the hook", () => {
        renderParallax(true);

        expect(useParallax).toHaveBeenCalledWith("/image.jpg", parallax, true);
    });
});
