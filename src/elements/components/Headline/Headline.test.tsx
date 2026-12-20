import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Headline from "./Headline";

describe("Headline", () => {
    it("renders an h1 by default", () => {
        render(<Headline>Title</Headline>);

        expect(
            screen.getByRole("heading", { level: 1, name: "Title" }),
        ).toBeInTheDocument();
    });

    it("renders an h2 when type is h2", () => {
        render(<Headline type="h2">Title</Headline>);

        expect(
            screen.getByRole("heading", { level: 2, name: "Title" }),
        ).toBeInTheDocument();
    });

    it("renders a bold uppercase Playfair Display headline by default", () => {
        const { container } = render(<Headline>Title</Headline>);

        expect(container.firstElementChild).toHaveStyle({
            fontFamily: '"PlayfairDisplay", sans-serif',
            fontWeight: "900",
            textTransform: "uppercase",
        });
        expect(container.firstElementChild).not.toHaveStyle({
            display: "flex",
        });
    });

    it("renders an uppercase headline with the divider variant", () => {
        const { container } = render(
            <Headline variant="divider">Title</Headline>,
        );

        expect(container.firstElementChild).toHaveStyle({
            textTransform: "uppercase",
            display: "flex",
        });
    });

    it("looks like bold body text with the poppins variant", () => {
        const { container } = render(
            <Headline variant="poppins">Title</Headline>,
        );

        expect(container.firstElementChild).toHaveStyle({
            fontFamily: '"Poppins", sans-serif',
            textTransform: "none",
        });
    });

    it("uses the variant's default margin when no margin is set", () => {
        const { container } = render(
            <Headline variant="divider">Title</Headline>,
        );

        expect(container.firstElementChild).toHaveStyle({
            margin: "64px auto",
        });
    });

    it("overrides the variant's default margin when margin is set", () => {
        const { container } = render(
            <Headline variant="divider" margin="0 0 2rem">
                Title
            </Headline>,
        );

        expect(container.firstElementChild).toHaveStyle({
            margin: "0px 0px 32px",
        });
    });

    it("hides visually but stays in the accessibility tree when visuallyHidden is set", () => {
        const { container, rerender } = render(<Headline>Title</Headline>);

        expect(container.firstElementChild).not.toHaveStyle({
            position: "absolute",
        });

        rerender(<Headline visuallyHidden>Title</Headline>);

        expect(container.firstElementChild).toHaveStyle({
            position: "absolute",
        });
        expect(
            screen.getByRole("heading", { level: 1, name: "Title" }),
        ).toBeInTheDocument();
    });
});
