import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useVideoPlayback } from "hooks/useVideoPlayback/useVideoPlayback";

import Video from "./Video";

// Playback and audio logic are tested in useVideoPlayback
vi.mock("hooks/useVideoPlayback/useVideoPlayback", () => ({
    useVideoPlayback: vi.fn(),
}));

const toggleVideo = vi.fn();

const renderVideo = () => {
    vi.mocked(useVideoPlayback).mockReturnValue({
        hasStarted: true,
        toggleVideo,
    });

    return render(
        <Video
            ariaLabel="Showreel"
            audioSrc="/clip.ogg"
            isActive
            isMuted
            src="/clip.mp4"
        />,
    );
};

const getVideo = () => screen.getByLabelText("Showreel") as HTMLVideoElement;

describe("Video", () => {
    beforeEach(() => {
        toggleVideo.mockClear();
    });

    it("renders a muted, looping inline video with source and label", () => {
        const { container } = renderVideo();

        const video = getVideo();
        expect(video.tagName).toBe("VIDEO");
        expect(video.muted).toBe(true);
        expect(video).toHaveAttribute("loop");
        expect(video).toHaveAttribute("playsinline");
        expect(container.querySelector("source")).toHaveAttribute(
            "src",
            "/clip.mp4",
        );
        expect(container.querySelector("source")).toHaveAttribute(
            "type",
            "video/mp4",
        );
    });

    it("toggles playback when it is clicked", async () => {
        renderVideo();

        await userEvent.click(getVideo());

        expect(toggleVideo).toHaveBeenCalledTimes(1);
    });

    it("prevents the context menu on the video", () => {
        renderVideo();

        const notPrevented = fireEvent.contextMenu(getVideo());

        expect(notPrevented).toBe(false);
    });
});
