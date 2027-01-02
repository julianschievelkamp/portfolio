import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ArtworkData } from "data/artworkData/artworkData";
import { artworkData } from "data/artworkData/artworkFixtures";
import { useStore } from "hooks/useStore";
import { useTiltPermission } from "hooks/useTiltPermission";
import type { TiltPermission } from "utils/deviceTilt/deviceTilt";

import { useArtworkMode } from "./useArtworkMode";

vi.mock("hooks/useTiltPermission", () => ({ useTiltPermission: vi.fn() }));

// The fallback order itself is tested in utils/artworkMode
const [photo, withVideo, withParallax] = artworkData;

const setPermission = (permission: TiltPermission) =>
    vi.mocked(useTiltPermission).mockReturnValue({
        permission,
        requestPermission: vi.fn(),
    });

const renderMode = (artwork: ArtworkData | undefined) =>
    renderHook((props) => useArtworkMode(props.artwork), {
        initialProps: { artwork },
    });

describe("useArtworkMode", () => {
    beforeEach(() => {
        useStore.setState({ selectedMode: null });
        setPermission("granted");
    });

    it("returns still while there is no artwork", () => {
        useStore.setState({ selectedMode: "motion" });

        expect(renderMode(undefined).result.current).toBe("still");
    });

    it.each(["granted", "denied", "unsupported"] as const)(
        "starts in depth without a choice where the permission is %s",
        (permission) => {
            setPermission(permission);

            expect(renderMode(withParallax).result.current).toBe("depth");
        },
    );

    it("starts in still without a choice where depth needs a permission request", () => {
        setPermission("required");

        expect(renderMode(withParallax).result.current).toBe("still");
    });

    it("falls back from motion to depth where depth works without a click", () => {
        useStore.setState({ selectedMode: "motion" });

        expect(renderMode(withParallax).result.current).toBe("depth");
    });

    it("falls back from motion to still where depth needs a permission request", () => {
        setPermission("required");
        useStore.setState({ selectedMode: "motion" });

        expect(renderMode(withParallax).result.current).toBe("still");
    });

    it("restores the selected mode as soon as an artwork supports it again", () => {
        useStore.setState({ selectedMode: "motion" });
        const { result, rerender } = renderMode(photo);
        expect(result.current).toBe("still");

        rerender({ artwork: withVideo });

        expect(result.current).toBe("motion");
        expect(useStore.getState().selectedMode).toBe("motion");
    });
});
