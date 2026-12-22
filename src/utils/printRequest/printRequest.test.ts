import { describe, expect, it } from "vitest";

import { getMailtoHref, getPrintRequestSubject } from "./printRequest";

const artwork = { title: "DADA YAGA", year: "2023" };
const size = { width: 30, height: 40, price: 180, edition: 15 };

describe("getPrintRequestSubject", () => {
    it("names the artwork and the size", () => {
        expect(getPrintRequestSubject(artwork, size)).toBe(
            "Print request: DADA YAGA, 2023 – 30 × 40 cm",
        );
    });

    it("leaves the size out when none is chosen", () => {
        expect(getPrintRequestSubject(artwork, null)).toBe(
            "Print request: DADA YAGA, 2023",
        );
    });
});

describe("getMailtoHref", () => {
    it("encodes the subject", () => {
        expect(getMailtoHref("mail@example.com", "Print request: A & B")).toBe(
            "mailto:mail@example.com?subject=Print%20request%3A%20A%20%26%20B",
        );
    });
});
