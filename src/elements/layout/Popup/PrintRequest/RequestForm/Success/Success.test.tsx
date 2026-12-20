import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Success from "./Success";

describe("Success", () => {
    it("confirms the request as status message", () => {
        render(<Success />);

        expect(screen.getByRole("status")).toHaveTextContent(
            "Thank you – I'll get back to you within a few days.",
        );
    });

    it("takes the focus so the message is read out", () => {
        render(<Success />);

        expect(screen.getByRole("status")).toHaveFocus();
    });
});
