import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Video from "./Video";

// The icon is replaced by its name so the switch can be verified
vi.mock("elements/components/Icon/Icon", () => ({
    default: ({ name }: { name: string }) => <span data-testid={name} />,
}));

// The audio logic is tested in useGaplessAudio, here only the connection to the video matters
const audio = vi.hoisted(() => ({
    prepare: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    isPlaying: vi.fn(),
}));
vi.mock("hooks/useGaplessAudio/useGaplessAudio", () => ({
    useGaplessAudio: () => audio,
}));

const renderVideo = (audio?: string, isActive = true) =>
    render(
        <Video
            ariaLabel="Showreel"
            audio={audio}
            isActive={isActive}
            src="/clip.mp4"
        />,
    );

const getVideo = () => screen.getByLabelText("Showreel") as HTMLVideoElement;
const getPlayButton = () => screen.getByLabelText("Play Showreel");
const getPauseButton = () => screen.getByLabelText("Pause Showreel");

describe("Video", () => {
    beforeEach(() => {
        audio.prepare.mockReset().mockResolvedValue(null);
        audio.start.mockReset().mockResolvedValue(undefined);
        audio.stop.mockReset();
        audio.isPlaying.mockReset().mockReturnValue(false);

        // jsdom does not implement play/pause, so the playback state is simulated
        let isPaused = true;
        vi.spyOn(
            HTMLMediaElement.prototype,
            "paused",
            "get",
        ).mockImplementation(() => isPaused);
        vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => {
            isPaused = false;
            // Like in the browser, play() fires the "play" event
            act(() => {
                document
                    .querySelector("video")
                    ?.dispatchEvent(new Event("play"));
            });
            return Promise.resolve();
        });
        vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(
            function (this: HTMLMediaElement) {
                isPaused = true;
                // Like in the browser, pause() fires the "pause" event
                this.dispatchEvent(new Event("pause"));
            },
        );
    });

    it("renders the video with source and label", () => {
        const { container } = renderVideo();

        const video = getVideo();
        expect(video.tagName).toBe("VIDEO");
        expect(container.querySelector("source")).toHaveAttribute(
            "src",
            "/clip.mp4",
        );
        expect(container.querySelector("source")).toHaveAttribute(
            "type",
            "video/mp4",
        );
    });

    it("shows the play button until the video has been started", async () => {
        renderVideo();
        expect(getPlayButton()).toBeVisible();

        await userEvent.click(getPlayButton());

        expect(getPauseButton()).not.toBeVisible();
    });

    it("switches icon and label between play and pause with the playback state", async () => {
        renderVideo();
        expect(screen.getByTestId("play")).toBeInTheDocument();

        await userEvent.click(getPlayButton());
        expect(screen.getByTestId("pause")).toBeInTheDocument();
        expect(screen.queryByTestId("play")).not.toBeInTheDocument();
        expect(getPauseButton()).toBeInTheDocument();

        await userEvent.click(getVideo());
        expect(screen.getByTestId("play")).toBeInTheDocument();
        expect(getPlayButton()).toBeInTheDocument();
    });

    it("plays the video via the play button", async () => {
        renderVideo();

        await userEvent.click(getPlayButton());

        expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
    });

    it("plays and pauses the video when it is clicked", async () => {
        renderVideo();

        // Before the first start only the play button is clickable
        await userEvent.click(getPlayButton());
        expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
        expect(getPauseButton()).not.toBeVisible();

        await userEvent.click(getVideo());
        expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
    });

    it("pauses the playing video when it becomes inactive", async () => {
        const { rerender } = renderVideo();
        await userEvent.click(getPlayButton());
        expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled();

        rerender(
            <Video
                ariaLabel="Showreel"
                audio={undefined}
                isActive={false}
                src="/clip.mp4"
            />,
        );

        expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
        expect(getPlayButton()).toBeInTheDocument();
    });

    it("hides the video and the play button while inactive", () => {
        renderVideo(undefined, false);

        expect(getVideo()).toHaveStyle({ opacity: "0", pointerEvents: "none" });
        expect(getPlayButton()).not.toBeVisible();
    });

    it("fades the playing video out when it becomes inactive", async () => {
        const { rerender } = renderVideo();
        await userEvent.click(getPlayButton());
        expect(getVideo()).toHaveStyle({ opacity: "1" });

        rerender(
            <Video
                ariaLabel="Showreel"
                audio={undefined}
                isActive={false}
                src="/clip.mp4"
            />,
        );

        expect(getVideo()).toHaveStyle({ opacity: "0" });
    });

    it("prevents the context menu on the video", () => {
        renderVideo();

        const notPrevented = fireEvent.contextMenu(getVideo());

        expect(notPrevented).toBe(false);
    });

    it("does not start any audio without an audio source", async () => {
        renderVideo();

        await userEvent.click(getPlayButton());
        fireEvent(getVideo(), new Event("playing"));

        expect(audio.prepare).toHaveBeenCalledTimes(1);
        expect(audio.start).not.toHaveBeenCalled();
    });

    it("prepares the audio on play and starts it at the video position once the video plays", async () => {
        renderVideo("/clip.ogg");
        const video = getVideo();
        video.currentTime = 5;

        await userEvent.click(getPlayButton());
        expect(audio.prepare).toHaveBeenCalledTimes(1);
        expect(audio.start).not.toHaveBeenCalled();

        fireEvent(video, new Event("playing"));

        expect(audio.start).toHaveBeenCalledTimes(1);
        expect(audio.start.mock.calls[0][0]()).toBe(5);
    });

    it("does not restart a running audio loop when the video loops", async () => {
        renderVideo("/clip.ogg");
        audio.isPlaying.mockReturnValue(true);

        await userEvent.click(getPlayButton());
        fireEvent(getVideo(), new Event("playing"));

        expect(audio.start).not.toHaveBeenCalled();
    });

    it("stops the audio when the video is paused", async () => {
        renderVideo("/clip.ogg");
        await userEvent.click(getPlayButton());
        audio.stop.mockClear();

        await userEvent.click(getVideo());

        expect(audio.stop).toHaveBeenCalledTimes(1);
    });

    it("stops the audio when the video is paused from outside", async () => {
        renderVideo("/clip.ogg");
        await userEvent.click(getPlayButton());
        audio.stop.mockClear();

        act(() => getVideo().pause());

        expect(audio.stop).toHaveBeenCalledTimes(1);
    });
});
