import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { ArtworkData } from "data/artworkData/artworkData";
import { downloadBlob } from "utils/exportFile/exportFile";
import { recordVideo, renderStill } from "utils/parallaxExport/parallaxExport";

import { useParallaxExport } from "./useParallaxExport";

vi.mock("utils/parallaxExport/parallaxExport", () => ({
    recordVideo: vi.fn(),
    renderStill: vi.fn(),
}));

vi.mock("utils/exportFile/exportFile", async (importOriginal) => ({
    ...(await importOriginal<typeof import("utils/exportFile/exportFile")>()),
    downloadBlob: vi.fn(),
}));

const artwork: ArtworkData = {
    alt: "Test artwork",
    aspectRatio: "1/1",
    image: { src: "/dna_xy_1.jpg", srcSet: "/dna_xy_1.jpg 1200w" },
    parallax: { kind: "single", depthMap: "/depth.png" },
    slug: "dna-xy-1",
    title: "DNA (XY) I",
    type: "analog",
    year: "2020",
};

describe("useParallaxExport", () => {
    it("starts idle", () => {
        const { result } = renderHook(() => useParallaxExport());

        expect(result.current.status).toEqual({ state: "idle" });
    });

    it("reports the progress of a video and downloads it", async () => {
        const video = new Blob(["video"]);
        let reportProgress: (progress: number) => void = () => {};
        let finish: (blob: Blob) => void = () => {};
        vi.mocked(recordVideo).mockImplementation((_artwork, onProgress) => {
            reportProgress = onProgress;
            return new Promise((resolve) => {
                finish = resolve;
            });
        });
        const { result } = renderHook(() => useParallaxExport());

        let done: Promise<void> = Promise.resolve();
        act(() => {
            done = result.current.startExport(artwork, "video");
        });
        expect(result.current.status).toEqual({
            state: "running",
            title: "DNA (XY) I",
            task: "video",
            progress: 0,
        });

        act(() => reportProgress(0.5));
        expect(result.current.status).toMatchObject({ progress: 0.5 });

        await act(async () => {
            finish(video);
            await done;
        });
        expect(downloadBlob).toHaveBeenCalledWith(video, "dna_xy_1.mp4");
        expect(result.current.status).toEqual({
            state: "done",
            title: "DNA (XY) I",
            task: "video",
            fileName: "dna_xy_1.mp4",
        });
    });

    it("downloads the still as JPEG", async () => {
        const still = new Blob(["image"]);
        vi.mocked(renderStill).mockResolvedValue(still);
        const { result } = renderHook(() => useParallaxExport());

        await act(() => result.current.startExport(artwork, "still"));

        expect(downloadBlob).toHaveBeenCalledWith(still, "dna_xy_1.jpg");
        expect(result.current.status).toMatchObject({ state: "done" });
    });

    it("reports a failed export with its reason", async () => {
        vi.mocked(renderStill).mockRejectedValue(new Error("Not found"));
        const { result } = renderHook(() => useParallaxExport());

        await act(() => result.current.startExport(artwork, "still"));

        expect(downloadBlob).not.toHaveBeenCalled();
        expect(result.current.status).toEqual({
            state: "failed",
            title: "DNA (XY) I",
            task: "still",
            message: "Not found",
        });
    });

    it("ignores further exports while one is running", async () => {
        let finish: (blob: Blob) => void = () => {};
        vi.mocked(renderStill).mockImplementation(
            () =>
                new Promise((resolve) => {
                    finish = resolve;
                }),
        );
        const { result } = renderHook(() => useParallaxExport());

        let done: Promise<void> = Promise.resolve();
        act(() => {
            done = result.current.startExport(artwork, "still");
        });
        await act(() => result.current.startExport(artwork, "video"));

        expect(recordVideo).not.toHaveBeenCalled();

        await act(async () => {
            finish(new Blob());
            await done;
        });
        expect(renderStill).toHaveBeenCalledOnce();
    });
});
