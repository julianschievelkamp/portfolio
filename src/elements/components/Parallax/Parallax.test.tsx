import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ParallaxData } from "data/artworkData/artworkData";
import { useParallaxEffect } from "hooks/useParallaxEffect/useParallaxEffect";

import Parallax from "./Parallax";

// Loading, rendering and readiness are tested in useParallaxEffect
vi.mock("hooks/useParallaxEffect/useParallaxEffect", () => ({
    useParallaxEffect: vi.fn(),
}));

const parallax: ParallaxData = { kind: "single", depthMap: "/depth.png" };

describe("Parallax", () => {
    it("renders a canvas hidden from assistive technology", () => {
        vi.mocked(useParallaxEffect).mockReturnValue({
            canvasRef: vi.fn(),
            isReady: true,
        });
        const { container } = render(
            <Parallax image="/image.jpg" isActive parallax={parallax} />,
        );

        expect(container.querySelector("canvas")).toHaveAttribute(
            "aria-hidden",
            "true",
        );
    });
});
