import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ParallaxData } from "data/portfolioData";
import { useParallax } from "hooks/useParallax/useParallax";
import { useTiltPermission } from "hooks/useTiltPermission";

import Parallax from "./Parallax";

vi.mock("hooks/useParallax/useParallax", () => ({
    useParallax: vi.fn(),
}));
vi.mock("hooks/useTiltPermission", () => ({ useTiltPermission: vi.fn() }));

const parallax: ParallaxData = { kind: "single", depthMap: "/depth.png" };
const requestPermission = vi.fn();

const mockState = (
    isReady: boolean,
    permission: ReturnType<typeof useTiltPermission>["permission"],
) => {
    vi.mocked(useParallax).mockReturnValue({
        canvasRef: vi.fn(),
        isReady,
    });
    vi.mocked(useTiltPermission).mockReturnValue({
        permission,
        requestPermission,
    });
};

const renderParallax = () =>
    render(<Parallax image="/image.jpg" isActive parallax={parallax} />);

describe("Parallax", () => {
    beforeEach(() => {
        requestPermission.mockClear();
    });

    it("renders a canvas hidden from assistive technology", () => {
        mockState(true, "unsupported");
        const { container } = renderParallax();

        expect(container.querySelector("canvas")).toHaveAttribute(
            "aria-hidden",
            "true",
        );
    });

    it("keeps the canvas invisible until it is ready", () => {
        mockState(false, "unsupported");
        const { container } = renderParallax();

        expect(container.querySelector("canvas")).toHaveStyle({ opacity: "0" });
    });

    it("passes image, parallax data and activity to the hook", () => {
        mockState(true, "unsupported");
        renderParallax();

        expect(useParallax).toHaveBeenCalledWith("/image.jpg", parallax, true);
    });

    it("keeps running briefly after deactivation, until the popup has faded out", () => {
        mockState(true, "unsupported");
        const { rerender } = renderParallax();

        rerender(
            <Parallax
                image="/image.jpg"
                isActive={false}
                parallax={parallax}
            />,
        );

        expect(useParallax).toHaveBeenLastCalledWith(
            "/image.jpg",
            parallax,
            true,
        );
    });

    it("asks for the tilt permission via a button where it is required", async () => {
        mockState(true, "required");
        renderParallax();

        await userEvent.click(
            screen.getByRole("button", { name: "Enable 3D tilt" }),
        );

        expect(requestPermission).toHaveBeenCalled();
    });

    it("shows no button if no permission is needed", () => {
        mockState(true, "granted");
        renderParallax();

        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("shows no button before the effect is ready", () => {
        mockState(false, "required");
        renderParallax();

        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
});
