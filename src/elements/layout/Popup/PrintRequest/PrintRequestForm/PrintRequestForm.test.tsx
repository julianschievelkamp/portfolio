import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { artworkData } from "data/artworkFixtures";
import { pages } from "data/navigationData";

import PrintRequestForm from "./PrintRequestForm";

const artwork = artworkData.find(({ print }) => print);
if (!artwork?.print) throw new Error("Missing fixture");
const { print } = artwork;

const renderForm = () =>
    render(
        <PrintRequestForm artwork={artwork} print={print} titleId="title" />,
    );

describe("PrintRequestForm", () => {
    it("renders the heading with the given id for the dialog name", () => {
        renderForm();

        expect(
            screen.getByRole("heading", { level: 2, name: "Request a print" }),
        ).toHaveAttribute("id", "title");
    });

    it("names the artwork", () => {
        renderForm();

        expect(
            screen.getByText(`${artwork.title}, ${artwork.year}`),
        ).toBeInTheDocument();
    });

    it("offers every size of the artwork", () => {
        renderForm();

        expect(screen.getAllByRole("radio")).toHaveLength(print.sizes.length);
    });

    it("selects a size when it is chosen", async () => {
        renderForm();
        const [firstSize] = screen.getAllByRole("radio");

        await userEvent.click(firstSize);

        expect(firstSize).toBeChecked();
    });

    it("requires name and a valid email, the message is optional", () => {
        renderForm();

        expect(screen.getByRole("textbox", { name: "Name" })).toBeRequired();
        expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute(
            "type",
            "email",
        );
        expect(screen.getByRole("textbox", { name: "Email" })).toBeRequired();
        expect(
            screen.getByRole("textbox", { name: "Message (optional)" }),
        ).not.toBeRequired();
    });

    it("links privacy policy and prints page in a new tab", () => {
        renderForm();

        expect(
            screen.getByRole("link", { name: "privacy policy" }),
        ).toHaveAttribute("href", pages.privacy.path);
        expect(
            screen.getByRole("link", { name: "Paper, framing & shipping" }),
        ).toHaveAttribute("href", pages.prints.path);
        screen
            .getAllByRole("link")
            .forEach((link) =>
                expect(link).toHaveAttribute("target", "_blank"),
            );
    });

    it("has a submit button", () => {
        renderForm();

        expect(
            screen.getByRole("button", { name: "Send request" }),
        ).toHaveAttribute("type", "submit");
    });
});
