import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ArtworkData } from "data/artworkData/artworkData";
import { artworkData as artworkFixtures } from "data/artworkData/artworkFixtures";
import { useArtworkMode } from "hooks/useArtworkMode/useArtworkMode";
import { unlockAudio } from "hooks/useGaplessAudio/useGaplessAudio";
import { type ArtworkMode, useStore } from "hooks/useStore";
import { useTiltPermission } from "hooks/useTiltPermission";

import Controls from "./Controls";

// Which mode is active (defaults and fallbacks) is tested in useArtworkMode
vi.mock("hooks/useArtworkMode/useArtworkMode", () => ({
    useArtworkMode: vi.fn(),
}));
vi.mock("hooks/useTiltPermission", () => ({ useTiltPermission: vi.fn() }));
vi.mock("hooks/useGaplessAudio/useGaplessAudio", () => ({
    unlockAudio: vi.fn(),
}));

// The icon is replaced by its name so the switch can be verified
vi.mock("elements/components/Icon/Icon", () => ({
    default: ({ name }: { name: string }) => <span data-testid={name} />,
}));

const requestPermission = vi.fn();

const withParallax = artworkFixtures.find((artwork) => artwork.parallax);
const withVideo = artworkFixtures.find((artwork) => artwork.video);
const withoutParallax = artworkFixtures.find(
    (artwork) => !artwork.parallax && !artwork.video,
);

const renderControls = (
    artwork: ArtworkData | undefined,
    permission: ReturnType<typeof useTiltPermission>["permission"],
    activeMode: ArtworkMode = "still",
) => {
    vi.mocked(useArtworkMode).mockReturnValue(activeMode);
    vi.mocked(useTiltPermission).mockReturnValue({
        permission,
        requestPermission,
    });

    if (!artwork) throw new Error("Missing fixture");

    return render(<Controls loadedArtwork={artwork} />);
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
        renderControls(withParallax, "required", "depth");

        await userEvent.click(screen.getByRole("button", { name: "still" }));

        expect(requestPermission).not.toHaveBeenCalled();
        expect(useStore.getState().selectedMode).toBe("still");
    });

    it("marks the active mode as pressed", () => {
        renderControls(withParallax, "granted", "depth");

        expect(screen.getByRole("button", { name: "depth" })).toHaveAttribute(
            "aria-pressed",
            "true",
        );
        expect(screen.getByRole("button", { name: "still" })).toHaveAttribute(
            "aria-pressed",
            "false",
        );
    });

    it("hides depth and motion for artworks without parallax or video data", () => {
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

    it("shows the mute button only while motion is active", () => {
        const { rerender } = renderControls(withVideo, "granted");
        const label = `Unmute ${withVideo?.title}`;
        expect(screen.queryByLabelText(label)).not.toBeInTheDocument();

        vi.mocked(useArtworkMode).mockReturnValue("motion");
        if (!withVideo) throw new Error("Missing fixture");
        rerender(<Controls loadedArtwork={withVideo} />);

        expect(screen.getByLabelText(label)).toBeInTheDocument();
    });

    it("renders no mute button for artworks without video", () => {
        renderControls(withoutParallax, "granted");

        expect(screen.queryByLabelText(/mute/i)).not.toBeInTheDocument();
    });

    it("unmutes via the mute button and unlocks the audio in the click", async () => {
        renderControls(withVideo, "granted", "motion");
        expect(screen.getByTestId("volumeOff")).toBeInTheDocument();

        await userEvent.click(
            screen.getByRole("button", { name: `Unmute ${withVideo?.title}` }),
        );

        expect(unlockAudio).toHaveBeenCalledTimes(1);
        expect(useStore.getState().isMuted).toBe(false);
        expect(screen.getByTestId("volumeUp")).toBeInTheDocument();
    });

    it("mutes via the mute button", async () => {
        useStore.setState({ isMuted: false });
        renderControls(withVideo, "granted", "motion");

        await userEvent.click(
            screen.getByRole("button", { name: `Mute ${withVideo?.title}` }),
        );

        expect(unlockAudio).not.toHaveBeenCalled();
        expect(useStore.getState().isMuted).toBe(true);
    });
});
