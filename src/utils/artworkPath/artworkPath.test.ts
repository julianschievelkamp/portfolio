import { describe, expect, it } from "vitest";

import { getArtworkPath, getArtworkSlug } from "./artworkPath";

describe("artworkPath", () => {
    it("reads the slug back from the path it created", () => {
        expect(getArtworkSlug(getArtworkPath("dna-xy-1"))).toBe("dna-xy-1");
    });

    it("accepts a path without trailing slash", () => {
        expect(getArtworkSlug("/work/aura")).toBe("aura");
    });

    it.each(["/", "/about/", "/work/", "/work/aura/more/"])(
        "returns null for %s",
        (path) => {
            expect(getArtworkSlug(path)).toBeNull();
        },
    );
});
