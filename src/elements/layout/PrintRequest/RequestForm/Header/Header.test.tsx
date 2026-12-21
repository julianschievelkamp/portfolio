import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Header from "./Header";

const introText = /Choose a size and I'll get back to you/;

describe("Header", () => {
    it("renders the title as h2", () => {
        render(<Header showIntro />);

        expect(
            screen.getByRole("heading", { level: 2, name: "Request a print" }),
        ).toBeInTheDocument();
    });

    it("shows the intro text", () => {
        render(<Header showIntro />);

        expect(screen.getByText(introText)).toBeInTheDocument();
    });

    it("hides the intro text", () => {
        render(<Header showIntro={false} />);

        expect(screen.queryByText(introText)).not.toBeInTheDocument();
    });
});
