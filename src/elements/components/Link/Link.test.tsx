import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Link from "./Link";

describe("Link", () => {
    it("renders an anchor with href and children", () => {
        render(<Link href="/about">About</Link>);

        expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
            "href",
            "/about",
        );
    });

    it("passes target through and sets rel noopener noreferrer for target _blank", () => {
        render(
            <Link href="https://example.com" target="_blank">
                External
            </Link>,
        );

        const link = screen.getByRole("link");
        expect(link).toHaveAttribute("target", "_blank");
        expect(link).toHaveAttribute("rel", "noopener noreferrer");
    });

    it("sets no rel without target _blank", () => {
        render(<Link href="/about">About</Link>);

        expect(screen.getByRole("link")).not.toHaveAttribute("rel");
    });

    it("sets aria-current only when aria-current is given", () => {
        const { rerender } = render(<Link href="/">Home</Link>);
        expect(screen.getByRole("link")).not.toHaveAttribute("aria-current");

        rerender(
            <Link aria-current="page" href="/">
                Home
            </Link>,
        );
        expect(screen.getByRole("link")).toHaveAttribute(
            "aria-current",
            "page",
        );
    });
});
