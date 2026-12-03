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

interface RenderOptions {
    hasStarted?: boolean;
    isActive?: boolean;
}

const renderVideo = ({
    hasStarted = true,
    isActive = true,
}: RenderOptions = {}) => {
    vi.mocked(useVideoPlayback).mockReturnValue({ hasStarted, toggleVideo });

    return render(
        <Video
            ariaLabel="Showreel"
            audioSrc="/clip.ogg"
            isActive={isActive}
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

    it("passes the video and its options to the playback hook", () => {
        renderVideo();

        expect(useVideoPlayback).toHaveBeenCalledWith(
            expect.objectContaining({ current: getVideo() }),
            { audioSrc: "/clip.ogg", isActive: true, isMuted: true },
        );
    });

    it("is visible once the active video has started", () => {
        renderVideo();

        expect(getVideo()).toHaveStyle({ opacity: "1" });
    });

    it("stays hidden until the video has started", () => {
        renderVideo({ hasStarted: false });

        expect(getVideo()).toHaveStyle({ opacity: "0" });
    });

    it("hides the video while inactive", () => {
        renderVideo({ isActive: false });

        expect(getVideo()).toHaveStyle({ opacity: "0", pointerEvents: "none" });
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
