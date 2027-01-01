import { act, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useVideoPlayback } from "./useVideoPlayback";

// The audio logic is tested in useGaplessAudio, here only the connection to the video matters
const audio = vi.hoisted(() => ({
    prepare: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    sync: vi.fn(),
    isPlaying: vi.fn(),
}));
vi.mock("hooks/useGaplessAudio/useGaplessAudio", () => ({
    useGaplessAudio: () => audio,
}));

interface PlaybackOptions {
    audioSrc: string;
    isActive: boolean;
    isMuted: boolean;
}

describe("useVideoPlayback", () => {
    let video: HTMLVideoElement;

    const renderPlayback = (options: Partial<PlaybackOptions> = {}) => {
        const videoRef = { current: video };

        return renderHook(
            (props: PlaybackOptions) => useVideoPlayback(videoRef, props),
            {
                initialProps: {
                    audioSrc: "/clip.ogg",
                    isActive: true,
                    isMuted: true,
                    ...options,
                },
            },
        );
    };

    beforeEach(() => {
        video = document.createElement("video");
        document.body.appendChild(video);

        audio.prepare.mockReset().mockResolvedValue(null);
        audio.start.mockReset().mockResolvedValue(undefined);
        audio.stop.mockReset();
        audio.sync.mockReset();
        audio.isPlaying.mockReset().mockReturnValue(false);

        // jsdom does not implement play/pause, so the playback state is simulated
        let isPaused = true;
        vi.spyOn(
            HTMLMediaElement.prototype,
            "paused",
            "get",
        ).mockImplementation(() => isPaused);
        vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(
            function (this: HTMLMediaElement) {
                isPaused = false;
                // Like in the browser, play() fires the "play" and "playing" events
                this.dispatchEvent(new Event("play"));
                this.dispatchEvent(new Event("playing"));
                return Promise.resolve();
            },
        );
        vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(
            function (this: HTMLMediaElement) {
                isPaused = true;
                // Like in the browser, pause() fires the "pause" event
                this.dispatchEvent(new Event("pause"));
            },
        );
    });

    afterEach(() => {
        video.remove();
    });

    describe("video", () => {
        it("starts the video automatically while active", () => {
            const { result } = renderPlayback();

            expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
            expect(result.current.hasStarted).toBe(true);
        });

        it("does not start the video while inactive", () => {
            const { result } = renderPlayback({ isActive: false });

            expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
            expect(result.current.hasStarted).toBe(false);
        });

        it("starts the video once it becomes active", () => {
            const { rerender } = renderPlayback({ isActive: false });

            rerender({ audioSrc: "/clip.ogg", isActive: true, isMuted: true });

            expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(1);
        });

        it("pauses the video when it becomes inactive", () => {
            const { rerender } = renderPlayback();

            rerender({ audioSrc: "/clip.ogg", isActive: false, isMuted: true });

            expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
        });

        it("reports the start only once the video is actually playing", () => {
            // Simulates a video that has not loaded enough data yet: only "play" fires
            vi.mocked(HTMLMediaElement.prototype.play).mockImplementation(
                function (this: HTMLMediaElement) {
                    this.dispatchEvent(new Event("play"));
                    return Promise.resolve();
                },
            );
            const { result } = renderPlayback();
            expect(result.current.hasStarted).toBe(false);

            act(() => {
                video.dispatchEvent(new Event("playing"));
            });

            expect(result.current.hasStarted).toBe(true);
        });

        it("pauses a running video and resumes a paused one on toggle", () => {
            const { result } = renderPlayback();

            act(() => result.current.toggleVideo());
            expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
            expect(video.paused).toBe(true);

            act(() => result.current.toggleVideo());
            expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
            expect(video.paused).toBe(false);
        });
    });

    describe("audio", () => {
        it("does not start the audio while muted", () => {
            renderPlayback();

            fireEvent(video, new Event("playing"));

            expect(audio.start).not.toHaveBeenCalled();
        });

        it("starts the audio with a long fade together with an autoplaying video when unmuted", () => {
            renderPlayback({ isMuted: false });

            expect(audio.start).toHaveBeenCalledTimes(1);
            expect(audio.start.mock.calls[0][1]).toBeUndefined();
        });

        it("starts the audio with a long fade once an unmuted video plays by itself", () => {
            renderPlayback({ isActive: false, isMuted: false });

            fireEvent(video, new Event("playing"));

            expect(audio.start).toHaveBeenCalledWith(
                expect.any(Function),
                "long",
            );
        });

        it("starts the audio quickly at the video position when unmuted during playback", () => {
            const { rerender } = renderPlayback();
            video.currentTime = 5;

            rerender({ audioSrc: "/clip.ogg", isActive: true, isMuted: false });

            expect(audio.start).toHaveBeenCalledTimes(1);
            expect(audio.start.mock.calls[0][0]()).toBe(5);
            expect(audio.start.mock.calls[0][1]).toBe("short");
        });

        it("does not start the audio when unmuted while the video is paused", () => {
            const { rerender } = renderPlayback({ isActive: false });

            rerender({
                audioSrc: "/clip.ogg",
                isActive: false,
                isMuted: false,
            });

            expect(audio.start).not.toHaveBeenCalled();
        });

        it("stops the audio quickly when it is muted", () => {
            const { rerender } = renderPlayback({ isMuted: false });
            audio.stop.mockClear();

            rerender({ audioSrc: "/clip.ogg", isActive: true, isMuted: true });

            expect(audio.stop).toHaveBeenCalledTimes(1);
            expect(audio.stop).toHaveBeenCalledWith("short");
        });

        it("stops the audio with a long fade when the video becomes inactive", () => {
            const { rerender } = renderPlayback({ isMuted: false });
            audio.stop.mockClear();

            rerender({
                audioSrc: "/clip.ogg",
                isActive: false,
                isMuted: false,
            });

            expect(audio.stop).toHaveBeenCalledWith("long");
        });

        it("stops the audio with a long fade on unmount", () => {
            const { unmount } = renderPlayback({ isMuted: false });
            audio.stop.mockClear();

            unmount();

            expect(audio.stop).toHaveBeenCalledWith();
        });

        it("does not restart a running audio loop when the video loops", () => {
            renderPlayback({ isMuted: false });
            audio.start.mockClear();
            audio.isPlaying.mockReturnValue(true);

            fireEvent(video, new Event("playing"));

            expect(audio.start).not.toHaveBeenCalled();
        });

        it("stops the audio quickly when the video is paused by click", () => {
            const { result } = renderPlayback({ isMuted: false });
            audio.stop.mockClear();

            act(() => result.current.toggleVideo());

            expect(audio.stop).toHaveBeenCalledTimes(1);
            expect(audio.stop).toHaveBeenCalledWith("short");
        });

        it("starts the audio quickly when the video is resumed by click", () => {
            const { result } = renderPlayback({ isMuted: false });
            act(() => result.current.toggleVideo());
            audio.start.mockClear();

            act(() => result.current.toggleVideo());

            expect(audio.start).toHaveBeenCalledWith(
                expect.any(Function),
                "short",
            );
        });

        it("uses a long fade again after a click was handled", () => {
            const { result } = renderPlayback({ isMuted: false });
            act(() => result.current.toggleVideo());
            act(() => result.current.toggleVideo());
            audio.stop.mockClear();

            act(() => video.pause());

            expect(audio.stop).toHaveBeenCalledWith("long");
        });

        it("prepares the audio when resuming an unmuted video", () => {
            const { result } = renderPlayback({ isMuted: false });
            act(() => result.current.toggleVideo());

            act(() => result.current.toggleVideo());

            expect(audio.prepare).toHaveBeenCalledTimes(1);
        });

        it("does not prepare the audio when resuming a muted video", () => {
            const { result } = renderPlayback();
            act(() => result.current.toggleVideo());

            act(() => result.current.toggleVideo());

            expect(audio.prepare).not.toHaveBeenCalled();
        });
    });

    describe("sync", () => {
        let readyState: number;

        beforeEach(() => {
            vi.useFakeTimers();
            readyState = HTMLMediaElement.HAVE_ENOUGH_DATA;
            vi.spyOn(
                HTMLMediaElement.prototype,
                "readyState",
                "get",
            ).mockImplementation(() => readyState);
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        it("regularly compares the audio with the video position", () => {
            renderPlayback({ isMuted: false });
            video.currentTime = 7;

            vi.advanceTimersByTime(1000);

            expect(audio.sync).toHaveBeenCalledTimes(2);
            expect(audio.sync).toHaveBeenCalledWith(7);
        });

        it("does not sync while the video is paused", () => {
            renderPlayback({ isActive: false, isMuted: false });

            vi.advanceTimersByTime(1000);

            expect(audio.sync).not.toHaveBeenCalled();
        });

        it("does not sync while the video is buffering", () => {
            renderPlayback({ isMuted: false });
            readyState = HTMLMediaElement.HAVE_CURRENT_DATA;

            vi.advanceTimersByTime(1000);

            expect(audio.sync).not.toHaveBeenCalled();
        });

        it("stops comparing after unmount", () => {
            const { unmount } = renderPlayback({ isMuted: false });
            unmount();

            vi.advanceTimersByTime(1000);

            expect(audio.sync).not.toHaveBeenCalled();
        });
    });
});
