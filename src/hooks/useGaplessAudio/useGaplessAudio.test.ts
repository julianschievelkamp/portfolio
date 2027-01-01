import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
    FADE_SECONDS,
    type useGaplessAudio as UseGaplessAudio,
} from "./useGaplessAudio";

// The shared AudioContext lives at module level, so every test loads a fresh module
let useGaplessAudio: typeof UseGaplessAudio;

// jsdom does not know the Web Audio API, so it is simulated
const BUFFER_DURATION = 60;
const sourceStart = vi.fn();
const sourceStop = vi.fn();
const gainSet = vi.fn();
const gainRamp = vi.fn();
let fakeContexts: FakeAudioContext[] = [];
let fakeSources: { loop: boolean }[] = [];

class FakeAudioContext {
    state = "running";
    currentTime = 0;
    outputLatency = 0;
    destination = {};
    resume = vi.fn().mockResolvedValue(undefined);
    close = vi.fn().mockResolvedValue(undefined);
    decodeAudioData = vi.fn().mockResolvedValue({ duration: BUFFER_DURATION });

    constructor() {
        fakeContexts.push(this);
    }

    createGain() {
        return {
            gain: {
                value: 1,
                setValueAtTime: gainSet,
                linearRampToValueAtTime: gainRamp,
                cancelScheduledValues: vi.fn(),
            },
            connect: vi.fn(),
            disconnect: vi.fn(),
        };
    }

    createBufferSource() {
        const source = {
            buffer: null,
            loop: false,
            connect: vi.fn(),
            disconnect: vi.fn(),
            start: sourceStart,
            stop: sourceStop,
            onended: null,
        };
        fakeSources.push(source);

        return source;
    }
}

describe("useGaplessAudio", () => {
    beforeEach(async () => {
        vi.resetModules();
        ({ useGaplessAudio } = await import("./useGaplessAudio"));
        sourceStart.mockClear();
        sourceStop.mockClear();
        gainSet.mockClear();
        gainRamp.mockClear();
        fakeContexts = [];
        fakeSources = [];
        vi.stubGlobal("AudioContext", FakeAudioContext);
        vi.stubGlobal(
            "fetch",
            vi.fn().mockResolvedValue({
                arrayBuffer: () => Promise.resolve(new ArrayBuffer(8)),
            }),
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("does not touch the Web Audio API without a source", async () => {
        const { result } = renderHook(() => useGaplessAudio());

        await expect(result.current.prepare()).resolves.toBeNull();
        await act(() => result.current.start(() => 0));

        expect(fakeContexts).toHaveLength(0);
        expect(fetch).not.toHaveBeenCalled();
        expect(result.current.isPlaying()).toBe(false);
    });

    it("loads and decodes the file only once", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));

        await act(async () => {
            await result.current.prepare();
            await result.current.prepare();
        });

        expect(fetch).toHaveBeenCalledTimes(1);
        expect(fetch).toHaveBeenCalledWith("/clip.ogg");
        expect(fakeContexts).toHaveLength(1);
        expect(fakeContexts[0].decodeAudioData).toHaveBeenCalledTimes(1);
    });

    it("sets the audio session to playback if available", async () => {
        const audioSession = { type: "auto" };
        vi.stubGlobal("navigator", { audioSession });
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));

        await act(() => result.current.prepare());

        expect(audioSession.type).toBe("playback");
    });

    it("resolves to null if the file cannot be loaded", async () => {
        vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));

        await act(async () => {
            await expect(result.current.prepare()).resolves.toBeNull();
            await result.current.start(() => 0);
        });

        expect(sourceStart).not.toHaveBeenCalled();
        expect(result.current.isPlaying()).toBe(false);
    });

    it("starts at the offset given by the caller", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));

        await act(() => result.current.start(() => 5));

        expect(sourceStart).toHaveBeenCalledWith(0, 5);
        expect(result.current.isPlaying()).toBe(true);
    });

    it("wraps an offset beyond the file duration", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));

        await act(() => result.current.start(() => BUFFER_DURATION + 7));

        expect(sourceStart).toHaveBeenCalledWith(0, 7);
    });

    it("loops the file natively with a single source", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));

        await act(() => result.current.start(() => 50));

        expect(fakeSources).toHaveLength(1);
        expect(fakeSources[0].loop).toBe(true);
    });

    it("starts ahead by the output latency", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));
        await act(() => result.current.prepare());
        fakeContexts[0].outputLatency = 0.2;

        await act(() => result.current.start(() => 5));

        expect(sourceStart).toHaveBeenCalledWith(0, 5.2);
    });

    it("fades in on start and out on stop slowly by default", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));
        await act(() => result.current.start(() => 0));

        expect(gainSet).toHaveBeenCalledWith(0, 0);
        expect(gainRamp).toHaveBeenCalledWith(1, FADE_SECONDS.long);

        sourceStop.mockClear();
        act(() => result.current.stop());

        expect(gainRamp).toHaveBeenLastCalledWith(0, FADE_SECONDS.long);
        expect(sourceStop).toHaveBeenCalledWith(FADE_SECONDS.long);
        expect(result.current.isPlaying()).toBe(false);
    });

    it("fades in slowly on every start, not only the first", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));
        await act(() => result.current.start(() => 0));
        act(() => result.current.stop());
        gainRamp.mockClear();

        await act(() => result.current.start(() => 0));

        expect(gainRamp).toHaveBeenCalledWith(1, FADE_SECONDS.long);
    });

    it("fades in and out quickly with a short fade", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));
        await act(() => result.current.start(() => 0, "short"));

        expect(gainRamp).toHaveBeenCalledWith(1, FADE_SECONDS.short);

        sourceStop.mockClear();
        act(() => result.current.stop("short"));

        expect(gainRamp).toHaveBeenLastCalledWith(0, FADE_SECONDS.short);
        expect(sourceStop).toHaveBeenCalledWith(FADE_SECONDS.short);
    });

    it("discards a start that was stopped while still loading", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));

        await act(async () => {
            const pending = result.current.start(() => 0);
            result.current.stop();
            await pending;
        });

        expect(sourceStart).not.toHaveBeenCalled();
        expect(result.current.isPlaying()).toBe(false);
    });

    it("resumes a suspended context before starting", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));
        await act(() => result.current.prepare());
        fakeContexts[0].state = "suspended";

        await act(() => result.current.start(() => 0));

        expect(fakeContexts[0].resume).toHaveBeenCalled();
        expect(sourceStart).toHaveBeenCalled();
    });

    it("restarts cleanly when started again", async () => {
        const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));
        await act(() => result.current.start(() => 0));
        sourceStop.mockClear();

        await act(() => result.current.start(() => 10));

        // The first loop was faded out, a new one is running
        expect(sourceStop).toHaveBeenCalled();
        expect(sourceStart).toHaveBeenLastCalledWith(
            expect.any(Number),
            expect.any(Number),
        );
        expect(result.current.isPlaying()).toBe(true);
    });

    describe("sync", () => {
        // Starts at position 0 and then lets the given time pass
        const startAndWait = async (seconds: number) => {
            const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));
            await act(() => result.current.start(() => 0));
            fakeContexts[0].currentTime = seconds;
            sourceStart.mockClear();
            sourceStop.mockClear();

            return result;
        };

        it("does nothing while no audio is playing", () => {
            const { result } = renderHook(() => useGaplessAudio("/clip.ogg"));

            result.current.sync(5);

            expect(sourceStart).not.toHaveBeenCalled();
        });

        it("leaves the audio untouched while the drift is not noticeable", async () => {
            const result = await startAndWait(10);

            for (let i = 0; i < 5; i += 1) result.current.sync(10.03);

            expect(sourceStart).not.toHaveBeenCalled();
        });

        it("realigns the audio with the video on lasting drift", async () => {
            const result = await startAndWait(10);

            result.current.sync(10.2);
            expect(sourceStart).not.toHaveBeenCalled();
            result.current.sync(10.2);

            expect(sourceStop).toHaveBeenCalledTimes(1);
            expect(sourceStart).toHaveBeenCalledTimes(1);
            expect(sourceStart).toHaveBeenCalledWith(10, 10.2);
            expect(result.current.isPlaying()).toBe(true);

            // The new loop is aligned, so nothing has to be corrected anymore
            result.current.sync(10.2);
            result.current.sync(10.2);
            expect(sourceStart).toHaveBeenCalledTimes(1);
        });

        it("ignores a single hiccup of the video", async () => {
            const result = await startAndWait(10);

            result.current.sync(10.2);
            result.current.sync(10);
            result.current.sync(10.2);

            expect(sourceStart).not.toHaveBeenCalled();
        });

        it("compares positions across the loop point", async () => {
            // The audio has just restarted while the video is right before its end
            const result = await startAndWait(3 * BUFFER_DURATION + 0.01);

            result.current.sync(BUFFER_DURATION - 0.02);
            result.current.sync(BUFFER_DURATION - 0.02);

            expect(sourceStart).not.toHaveBeenCalled();
        });

        it("waits while the context is suspended", async () => {
            const result = await startAndWait(10);
            fakeContexts[0].state = "suspended";

            result.current.sync(20);
            result.current.sync(20);

            expect(sourceStart).not.toHaveBeenCalled();
        });
    });

    it("stops the loop on unmount but keeps the context open", async () => {
        const { result, unmount } = renderHook(() =>
            useGaplessAudio("/clip.ogg"),
        );
        await act(() => result.current.start(() => 0));
        sourceStop.mockClear();

        unmount();

        expect(sourceStop).toHaveBeenCalled();
        expect(fakeContexts[0].close).not.toHaveBeenCalled();
    });

    it("shares one context between all instances", async () => {
        const first = renderHook(() => useGaplessAudio("/first.ogg"));
        await act(() => first.result.current.prepare());
        first.unmount();

        const second = renderHook(() => useGaplessAudio("/second.ogg"));
        await act(() => second.result.current.start(() => 0));

        expect(fakeContexts).toHaveLength(1);
        expect(sourceStart).toHaveBeenCalled();
    });
});
