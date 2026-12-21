import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { contactEmail } from "data/siteData";

import ErrorText from "./ErrorText";

describe("ErrorText", () => {
    it("reports the failure as alert", () => {
        render(<ErrorText subject="Print request" />);

        expect(screen.getByRole("alert")).toHaveTextContent(
            "Your request could not be sent.",
        );
    });

    it("links the contact email with the given subject", () => {
        render(<ErrorText subject="Print request: Title, 2024" />);

        expect(
            screen.getByRole("link", { name: contactEmail }),
        ).toHaveAttribute(
            "href",
            `mailto:${contactEmail}?subject=Print%20request%3A%20Title%2C%202024`,
        );
    });
});
