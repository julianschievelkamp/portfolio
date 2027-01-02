import { afterEach, describe, expect, it, vi } from "vitest";

import { downloadBlob, pickVideoMimeType, toFileName } from "./exportFile";

describe("toFileName", () => {
    it("uses the name of the image file", () => {
        expect(
            toFileName("/src/assets/artworks/dna_xy_1/dna_xy_1.jpg", "mp4"),
        ).toBe("dna_xy_1.mp4");
    });

    it("drops the hash of a build", () => {
        expect(toFileName("/assets/static/maya_2.OAm56g6B.jpg", "jpg")).toBe(
            "maya_2.jpg",
        );
    });

    it("falls back to a generic name without a file name", () => {
        expect(toFileName("", "jpg")).toBe("artwork.jpg");
    });
});

describe("pickVideoMimeType", () => {
    it("prefers H.264 High Profile", () => {
        expect(pickVideoMimeType(() => true)).toBe(
            "video/mp4;codecs=avc1.640028",
        );
    });

    it("falls back to a more general MP4 type", () => {
        expect(pickVideoMimeType((type) => type === "video/mp4")).toBe(
            "video/mp4",
        );
    });

    it("returns null if the browser cannot record MP4", () => {
        expect(pickVideoMimeType(() => false)).toBeNull();
    });
});

describe("downloadBlob", () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllGlobals();
    });

    it("downloads the blob under the given name and releases its URL", () => {
        vi.useFakeTimers();
        const createObjectURL = vi.fn(() => "blob:export");
        const revokeObjectURL = vi.fn();
        vi.stubGlobal("URL", { createObjectURL, revokeObjectURL });
        const click = vi
            .spyOn(HTMLAnchorElement.prototype, "click")
            .mockImplementation(function (this: HTMLAnchorElement) {
                expect(this.href).toBe("blob:export");
                expect(this.download).toBe("aura.mp4");
            });

        downloadBlob(new Blob(["video"]), "aura.mp4");
        vi.runAllTimers();

        expect(click).toHaveBeenCalledOnce();
        expect(revokeObjectURL).toHaveBeenCalledWith("blob:export");
    });
});
