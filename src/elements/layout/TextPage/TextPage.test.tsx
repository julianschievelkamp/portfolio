import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import TextPage from "./TextPage";

const sections = [
    { headline: "First Section", paragraphs: ["First text", "Second text"] },
    { headline: "Second Section", items: ["One", "Two"], ordered: true },
    { headline: "Third Section", items: ["Fact"] },
];

describe("TextPage", () => {
    it("renders one region per section, named by its h2 headline", () => {
        render(<TextPage sections={sections} />);

        for (const { headline } of sections) {
            const region = screen.getByRole("region", { name: headline });
            expect(
                within(region).getByRole("heading", {
                    level: 2,
                    name: headline,
                }),
            ).toBeInTheDocument();
        }
    });

    it("renders the paragraphs of a section without a list", () => {
        render(<TextPage sections={sections} />);

        const region = screen.getByRole("region", { name: "First Section" });
        expect(within(region).getByText("First text")).toBeInTheDocument();
        expect(within(region).getByText("Second text")).toBeInTheDocument();
        expect(within(region).queryByRole("list")).not.toBeInTheDocument();
    });

    it("renders items as an ordered list if requested", () => {
        render(<TextPage sections={sections} />);

        const region = screen.getByRole("region", { name: "Second Section" });
        const list = within(region).getByRole("list");
        expect(list.tagName).toBe("OL");
        expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    });

    it("renders items as an unordered list by default", () => {
        render(<TextPage sections={sections} />);

        const region = screen.getByRole("region", { name: "Third Section" });
        expect(within(region).getByRole("list").tagName).toBe("UL");
    });

    it("declares the language if given", () => {
        render(<TextPage lang="de" sections={sections} />);

        expect(
            screen.getByText("First text").closest("[lang]"),
        ).toHaveAttribute("lang", "de");
    });

    it("declares no language by default", () => {
        render(<TextPage sections={sections} />);

        expect(screen.getByText("First text").closest("[lang]")).toBeNull();
    });
});
