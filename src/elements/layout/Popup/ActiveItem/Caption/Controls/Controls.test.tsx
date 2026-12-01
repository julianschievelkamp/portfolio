import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PortfolioItem } from "data/portfolioData";
import { portfolioData as portfolioFixtures } from "data/portfolioFixtures";
import { unlockAudio } from "hooks/useGaplessAudio/useGaplessAudio";
import { useStore } from "hooks/useStore";
import { useTiltPermission } from "hooks/useTiltPermission";

import Controls from "./Controls";

vi.mock("hooks/useTiltPermission", () => ({ useTiltPermission: vi.fn() }));
vi.mock("hooks/useGaplessAudio/useGaplessAudio", () => ({
    unlockAudio: vi.fn(),
}));

// The icon is replaced by its name so the switch can be verified
vi.mock("elements/components/Icon/Icon", () => ({
    default: ({ name }: { name: string }) => <span data-testid={name} />,
}));

const requestPermission = vi.fn();

const withParallax = portfolioFixtures.find((item) => item.parallax);
const withVideo = portfolioFixtures.find((item) => item.video);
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

    return render(<Controls loadedItem={item} />);
};

describe("Controls", () => {
    beforeEach(() => {
        requestPermission.mockClear();
        vi.mocked(unlockAudio).mockClear();
        useStore.setState({ selectedMode: "still", isMuted: true });
    });

    it("requests the tilt permission when depth is selected where it is required", async () => {
        renderControls(withParallax, "required");

        await userEvent.click(screen.getByRole("button", { name: "depth" }));

        expect(requestPermission).toHaveBeenCalledTimes(1);
        expect(useStore.getState().selectedMode).toBe("depth");
    });

    it("switches to depth without a request where no permission is needed", async () => {
        renderControls(withParallax, "granted");

        await userEvent.click(screen.getByRole("button", { name: "depth" }));

        expect(requestPermission).not.toHaveBeenCalled();
        expect(useStore.getState().selectedMode).toBe("depth");
    });

    it("requests nothing for other modes", async () => {
        useStore.setState({ selectedMode: "depth" });
        renderControls(withParallax, "required");

        await userEvent.click(screen.getByRole("button", { name: "still" }));

        expect(requestPermission).not.toHaveBeenCalled();
        expect(useStore.getState().selectedMode).toBe("still");
    });

    it("marks the active mode as pressed", () => {
        useStore.setState({ selectedMode: "depth" });
        renderControls(withParallax, "granted");

        expect(screen.getByRole("button", { name: "depth" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
        expect(screen.getByRole("button", { name: "still" })).toHaveAttribute(
            "aria-pressed",
            "false",
        );
    });

    it("starts in depth without a choice where no permission request is needed", () => {
        useStore.setState({ selectedMode: null });
        renderControls(withParallax, "granted");

        expect(screen.getByRole("button", { name: "depth" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
    });

    it("starts in still without a choice where depth needs a permission request", () => {
        useStore.setState({ selectedMode: null });
        renderControls(withParallax, "required");

        expect(screen.getByRole("button", { name: "still" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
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

    it("falls back from motion to depth for items with parallax", () => {
        useStore.setState({ selectedMode: "motion" });
        renderControls(withParallax, "granted");

        expect(screen.getByRole("button", { name: "depth" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
    });

    it("falls back from motion to still where depth needs a permission request", () => {
        useStore.setState({ selectedMode: "motion" });
        renderControls(withParallax, "required");

        expect(screen.getByRole("button", { name: "still" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
    });

    it.each(["depth", "motion"] as const)(
        "falls back from %s to still for items without parallax or video",
        (mode) => {
            useStore.setState({ selectedMode: mode });
            renderControls(withoutParallax, "granted");

            expect(
                screen.getByRole("button", { name: "still" }),
            ).toHaveAttribute("aria-pressed", "true");
        },
    );

    it("restores the selected mode as soon as an item supports it again", () => {
        useStore.setState({ selectedMode: "motion" });
        const { rerender } = renderControls(withoutParallax, "granted");

        if (!withVideo) throw new Error("Missing fixture");
        rerender(<Controls loadedItem={withVideo} />);

        expect(screen.getByRole("button", { name: "motion" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
        expect(useStore.getState().selectedMode).toBe("motion");
    });

    it("shows the mute button only while motion is active", () => {
        renderControls(withVideo, "granted");
        const label = `Unmute ${withVideo?.title}`;
        expect(screen.queryByLabelText(label)).not.toBeInTheDocument();

        act(() => useStore.setState({ selectedMode: "motion" }));

        expect(screen.getByLabelText(label)).toBeInTheDocument();
    });

    it("renders no mute button for items without video", () => {
        renderControls(withoutParallax, "granted");

        expect(screen.queryByLabelText(/mute/i)).not.toBeInTheDocument();
    });

    it("unmutes via the mute button and unlocks the audio in the click", async () => {
        useStore.setState({ selectedMode: "motion" });
        renderControls(withVideo, "granted");
        expect(screen.getByTestId("volumeOff")).toBeInTheDocument();

        await userEvent.click(
            screen.getByRole("button", { name: `Unmute ${withVideo?.title}` }),
        );

        expect(unlockAudio).toHaveBeenCalledTimes(1);
        expect(useStore.getState().isMuted).toBe(false);
        expect(screen.getByTestId("volumeUp")).toBeInTheDocument();
    });

    it("mutes via the mute button", async () => {
        useStore.setState({ selectedMode: "motion", isMuted: false });
        renderControls(withVideo, "granted");

        await userEvent.click(
            screen.getByRole("button", { name: `Mute ${withVideo?.title}` }),
        );

        expect(unlockAudio).not.toHaveBeenCalled();
        expect(useStore.getState().isMuted).toBe(true);
    });
});
