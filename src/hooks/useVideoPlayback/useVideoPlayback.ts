import { type RefObject, useEffect, useRef, useState } from "react";

import {
    type AudioFade,
    useGaplessAudio,
} from "hooks/useGaplessAudio/useGaplessAudio";

// How often the audio is compared with the video position
const SYNC_INTERVAL_MS = 500;

interface VideoPlaybackOptions {
    audioSrc: string;
    isActive: boolean;
    isMuted: boolean;
}

export const useVideoPlayback = (
    videoRef: RefObject<HTMLVideoElement | null>,
    { audioSrc, isActive, isMuted }: VideoPlaybackOptions,
) => {
    const [hasStarted, setHasStarted] = useState(false);
    // Last mute state applied to the audio, read by the event listeners
    const isMutedRef = useRef(isMuted);
    // Fade for the next "playing" or "pause" event: short after a click, otherwise long
    const nextFadeRef = useRef<AudioFade>("long");

    const { isPlaying, prepare, start, stop, sync } = useGaplessAudio(audioSrc);

    const toggleVideo = () => {
        nextFadeRef.current = "short";

        if (videoRef.current?.paused) {
            // Unlocks the AudioContext in the click; audio only starts on the "playing" event
            if (!isMuted) prepare();

            // If the browser rejects playback, the video simply stays paused
            videoRef.current.play().catch(() => {
                nextFadeRef.current = "long";
            });
        } else {
            videoRef.current?.pause();
        }
    };

    // "playing" only fires once enough data is loaded and frames are actually rendered
    // ("play" fires immediately), so the video fades in without stuttering.
    // Registered before the autoplay below so the first event is not missed.
    useEffect(() => {
        const video = videoRef.current;

        if (!video) return;

        const handlePlaying = () => setHasStarted(true);

        video.addEventListener("playing", handlePlaying);

        return () => video.removeEventListener("playing", handlePlaying);
    }, [videoRef]);

    // An active video starts automatically, an inactive one (e.g. when the lightbox is closed) is paused
    useEffect(() => {
        const video = videoRef.current;

        if (!video) return;

        if (isActive) {
            // The video itself is always muted, so autoplay is allowed by the browser
            video.play().catch(() => undefined);
        } else {
            video.pause();
        }
    }, [isActive, videoRef]);

    // The audio starts at the video position and then loops on its own, see the sync below.
    // Without a click (autoplay, closing the lightbox, unmount) it fades in and out slowly.
    useEffect(() => {
        const video = videoRef.current;

        if (!video) return;

        const takeNextFade = () => {
            const fade = nextFadeRef.current;
            nextFadeRef.current = "long";
            return fade;
        };

        // The video loop triggers "playing" again, but a running audio loop stays untouched
        const handlePlaying = () => {
            const fade = takeNextFade();

            if (!isMutedRef.current && !isPlaying()) {
                start(() => video.currentTime, fade);
            }
        };

        const handlePause = () => stop(takeNextFade());

        // An already running, unmuted video (e.g. after autoplay) starts the audio right away
        if (!video.paused && !isMutedRef.current) {
            start(() => video.currentTime);
        }

        video.addEventListener("playing", handlePlaying);
        video.addEventListener("pause", handlePause);

        return () => {
            video.removeEventListener("playing", handlePlaying);
            video.removeEventListener("pause", handlePause);
            stop();
        };
    }, [videoRef, audioSrc, start, stop, isPlaying]);

    // Keeps the audio aligned with the video. While the video is buffering or seeking,
    // its position stands still and must not pull the audio back again and again.
    useEffect(() => {
        const timer = setInterval(() => {
            const video = videoRef.current;

            if (
                !video ||
                video.paused ||
                video.seeking ||
                video.readyState < HTMLMediaElement.HAVE_FUTURE_DATA
            )
                return;

            sync(video.currentTime);
        }, SYNC_INTERVAL_MS);

        return () => clearInterval(timer);
    }, [videoRef, sync]);

    // Muting and unmuting by the user fades the audio quickly
    useEffect(() => {
        const video = videoRef.current;

        if (!video || isMutedRef.current === isMuted) return;

        isMutedRef.current = isMuted;

        if (isMuted) {
            stop("short");
        } else if (!video.paused) {
            start(() => video.currentTime, "short");
        }
    }, [videoRef, isMuted, start, stop]);

    return { toggleVideo, hasStarted };
};
