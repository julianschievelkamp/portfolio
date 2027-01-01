import { useCallback, useEffect, useRef } from "react";

// "short" only avoids clicks when starting or stopping in the middle of the wave,
// "long" gently blends the audio in and out
export type AudioFade = "short" | "long";

// Duration of the fade-in and fade-out in seconds
export const FADE_SECONDS: Record<AudioFade, number> = {
    short: 0.02,
    long: 0.3,
};
// Overlap of the old and new position when the audio is realigned with the video
const RESYNC_FADE_SECONDS = 0.05;
// Deviations below this are not perceived as out of sync
const MAX_DRIFT_SECONDS = 0.05;
// A single deviation may just be a hiccup of the video (e.g. at its loop point)
const DRIFTS_BEFORE_RESYNC = 2;

// The Audio Session API (Safari 16.4+) is not yet part of the TypeScript DOM types
interface AudioSession {
    type:
        | "auto"
        | "playback"
        | "transient"
        | "transient-solo"
        | "ambient"
        | "play-and-record";
}

type NavigatorWithAudioSession = Navigator & { audioSession?: AudioSession };

interface PlayingLoop {
    buffer: AudioBuffer;
    driftCount: number;
    gain: GainNode;
    // Context time at which the file would have started at position 0
    origin: number;
    source: AudioBufferSourceNode;
}

// One AudioContext is shared by all videos. Safari only unlocks a context within a click,
// so a context created later (e.g. after navigating to the next artwork) would stay silent.
let sharedContext: AudioContext | null = null;

const getSharedContext = () => {
    if (!sharedContext) {
        // iOS dampens Web Audio by default when the silent switch is active ("ambient").
        // "playback" behaves like a <video> element and stays audible.
        const { audioSession } = navigator as NavigatorWithAudioSession;
        if (audioSession) audioSession.type = "playback";

        sharedContext = new AudioContext();
    }

    return sharedContext;
};

// Must be called within the click that unmutes, so Safari allows the shared context to play.
// The file itself is loaded later by the video via prepare/start.
export const unlockAudio = () => {
    getSharedContext()
        .resume()
        .catch(() => undefined);
};

// Time until a scheduled sample is actually heard, e.g. noticeable with Bluetooth headphones
const getLatency = (context: AudioContext) =>
    context.outputLatency || context.baseLatency || 0;

// Starts an endless loop so that the given position (seconds) is heard right now
const startLoop = (
    context: AudioContext,
    buffer: AudioBuffer,
    position: number,
    fadeSeconds: number,
): PlayingLoop => {
    const now = context.currentTime;
    const offset = (position + getLatency(context)) % buffer.duration;

    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const gain = context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(1, now + fadeSeconds);

    source.connect(gain);
    gain.connect(context.destination);
    source.onended = () => {
        source.disconnect();
        gain.disconnect();
    };
    source.start(now, offset);

    return { buffer, driftCount: 0, gain, origin: now - offset, source };
};

const stopLoop = (
    context: AudioContext,
    { gain, source }: PlayingLoop,
    fadeSeconds: number,
) => {
    const now = context.currentTime;
    const stopTime = now + fadeSeconds;

    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, stopTime);
    source.stop(stopTime);
};

// Distance from the audible audio position to the video position in seconds.
// Measured the short way around the loop, so 0.1 s and 14.9 s of a 15 s file are 0.2 s apart.
const getDrift = (
    context: AudioContext,
    { buffer: { duration }, origin }: PlayingLoop,
    position: number,
) => {
    const heard = context.currentTime - origin - getLatency(context);
    const drift = (position - heard) % duration;

    return drift - duration * Math.round(drift / duration);
};

// Plays an audio file in a gapless loop (Web Audio API).
// Depending on the browser, an <audio loop> element produces an audible pause at the loop point.
// The file repeats sample-accurately without a crossfade, so it has to loop seamlessly by itself
// and be exactly as long as its video.
export const useGaplessAudio = (src?: string) => {
    const contextRef = useRef<AudioContext | null>(null);
    const bufferPromiseRef = useRef<Promise<AudioBuffer | null> | null>(null);
    const playingRef = useRef<PlayingLoop | null>(null);
    // Incremented on every start/stop so outdated asynchronous starts are discarded
    const requestRef = useRef(0);

    const stop = useCallback((fade: AudioFade = "long") => {
        requestRef.current += 1;

        const context = contextRef.current;
        const playing = playingRef.current;
        if (!playing || !context) return;

        // The loop fades out on a detached reference, a new start is possible immediately
        stopLoop(context, playing, FADE_SECONDS[fade]);
        playingRef.current = null;
    }, []);

    // Must be called within a user interaction (click) the first time
    // so the shared AudioContext is unlocked. Loads and decodes the file once.
    const prepare = useCallback((): Promise<AudioBuffer | null> => {
        if (!src) return Promise.resolve(null);

        const context = getSharedContext();
        contextRef.current = context;
        context.resume().catch(() => undefined);

        if (!bufferPromiseRef.current) {
            bufferPromiseRef.current = fetch(src)
                .then((response) => response.arrayBuffer())
                .then((data) => context.decodeAudioData(data))
                // Without a loadable audio track the video simply continues silently
                .catch(() => null);
        }

        return bufferPromiseRef.current;
    }, [src]);

    // Starts the loop at the position supplied by the caller (seconds).
    // The position is only read after loading so audio and video stay in sync.
    const start = useCallback(
        async (getOffset: () => number, fade: AudioFade = "long") => {
            stop(fade);
            const request = requestRef.current;

            const buffer = await prepare();
            const context = contextRef.current;

            if (!buffer || !context || request !== requestRef.current) return;

            if (context.state === "suspended") {
                await context.resume().catch(() => undefined);
                if (request !== requestRef.current) return;
            }

            playingRef.current = startLoop(
                context,
                buffer,
                getOffset(),
                FADE_SECONDS[fade],
            );
        },
        [prepare, stop],
    );

    // Audio and video run on different clocks and the video may stutter, so they slowly drift apart.
    // Called regularly with the video position, this realigns the audio once the drift becomes noticeable.
    const sync = useCallback((position: number) => {
        const context = contextRef.current;
        const playing = playingRef.current;
        if (!playing || !context || context.state !== "running") return;

        if (
            Math.abs(getDrift(context, playing, position)) <= MAX_DRIFT_SECONDS
        ) {
            playing.driftCount = 0;
            return;
        }

        playing.driftCount += 1;
        if (playing.driftCount < DRIFTS_BEFORE_RESYNC) return;

        stopLoop(context, playing, RESYNC_FADE_SECONDS);
        playingRef.current = startLoop(
            context,
            playing.buffer,
            position,
            RESYNC_FADE_SECONDS,
        );
    }, []);

    const isPlaying = useCallback(() => playingRef.current !== null, []);

    // The shared context stays open for the next video, only this loop fades out
    useEffect(() => stop, [stop]);

    return { prepare, start, stop, sync, isPlaying };
};
