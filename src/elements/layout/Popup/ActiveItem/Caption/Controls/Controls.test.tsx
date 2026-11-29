import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PortfolioItem } from "data/portfolioData";
import { portfolioData as portfolioFixtures } from "data/portfolioFixtures";
import { useTiltPermission } from "hooks/useTiltPermission";

import Controls from "./Controls";

vi.mock("hooks/useTiltPermission", () => ({ useTiltPermission: vi.fn() }));

const requestPermission = vi.fn();
const setCurrentMode = vi.fn();

const withParallax = portfolioFixtures.find((item) => item.parallax);
const withoutParallax = portfolioFixtures.find(
    (item) => !item.parallax && !item.video,
);

const renderControls = (
    item: PortfolioItem | undefined,
    permission: ReturnType<typeof useTiltPermission>["permission"],
) => {
    vi.mocked(useTiltPermission).mockReturnValue({
        permission,
        requestPermission,
    });

    if (!item) throw new Error("Missing fixture");

    return render(
        <Controls
            currentMode="still"
            loadedItem={item}
            setCurrentMode={setCurrentMode}
        />,
    );
};

describe("Controls", () => {
    beforeEach(() => {
        requestPermission.mockClear();
        setCurrentMode.mockClear();
    });

    it("requests the tilt permission when depth is selected where it is required", async () => {
        renderControls(withParallax, "required");

        await userEvent.click(screen.getByRole("button", { name: "depth" }));

        expect(requestPermission).toHaveBeenCalledTimes(1);
        expect(setCurrentMode).toHaveBeenCalledWith("depth");
    });

    it("switches to depth without a request where no permission is needed", async () => {
        renderControls(withParallax, "granted");

        await userEvent.click(screen.getByRole("button", { name: "depth" }));

        expect(requestPermission).not.toHaveBeenCalled();
        expect(setCurrentMode).toHaveBeenCalledWith("depth");
    });

    it("requests nothing for other modes", async () => {
        renderControls(withParallax, "required");

        await userEvent.click(screen.getByRole("button", { name: "still" }));

        expect(requestPermission).not.toHaveBeenCalled();
        expect(setCurrentMode).toHaveBeenCalledWith("still");
    });

    it("hides depth and motion for items without parallax or video data", () => {
        renderControls(withoutParallax, "required");

        expect(
            screen.queryByRole("button", { name: "depth" }),
        ).not.toBeInTheDocument();
        expect(
            screen.queryByRole("button", { name: "motion" }),
        ).not.toBeInTheDocument();
        expect(
            screen.getByRole("button", { name: "still" }),
        ).toBeInTheDocument();
    });
});
