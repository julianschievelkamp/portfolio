import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { artworkData } from "data/artworkFixtures";
import { pages } from "data/siteData";
import { contactEmail } from "data/siteData";
import { useMediaQuery } from "hooks/useMediaQuery";
import type { RequestFormStatus } from "hooks/useRequestForm/useRequestForm";

import RequestForm from "./RequestForm";

const formState = vi.hoisted(() => ({
    status: "idle" as RequestFormStatus,
    submit: vi.fn((event: Event) => event.preventDefault()),
}));

vi.mock("hooks/useRequestForm/useRequestForm", () => ({
    useRequestForm: () => formState,
}));
// jsdom has no window.matchMedia
vi.mock("hooks/useMediaQuery", () => ({ useMediaQuery: vi.fn() }));

const artwork = artworkData.find(({ print }) => print);
if (!artwork?.print) throw new Error("Missing fixture");
const { print } = artwork;

const renderRequestForm = () =>
    render(<RequestForm artwork={artwork} print={print} />);

describe("RequestForm", () => {
    beforeEach(() => {
        formState.status = "idle";
        formState.submit.mockClear();
        vi.mocked(useMediaQuery).mockReturnValue(false);
    });

    it("renders the heading", () => {
        renderRequestForm();

        expect(
            screen.getByRole("heading", { level: 2, name: "Request a print" }),
        ).toBeInTheDocument();
    });

    it("offers every size of the artwork", () => {
        renderRequestForm();

        expect(screen.getAllByRole("radio")).toHaveLength(print.sizes.length);
    });

    it("selects a size when it is chosen", async () => {
        renderRequestForm();
        const [firstSize] = screen.getAllByRole("radio");

        await userEvent.click(firstSize);

        expect(firstSize).toBeChecked();
    });

    it("requires name and a valid email, the message is optional", () => {
        renderRequestForm();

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

    it("names the fields as the form service expects", () => {
        renderRequestForm();

        expect(screen.getByRole("textbox", { name: "Name" })).toHaveAttribute(
            "name",
            "fi-sender-fullName",
        );
        expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute(
            "name",
            "fi-sender-email",
        );
        expect(
            screen.getByRole("textbox", { name: "Message (optional)" }),
        ).toHaveAttribute("name", "fi-text-message");
        screen
            .getAllByRole("radio")
            .forEach((radio) =>
                expect(radio).toHaveAttribute("name", "fi-radio-size"),
            );
    });

    it("sends artwork and price of the chosen size along", async () => {
        const { container } = renderRequestForm();
        const hiddenValue = (name: string) =>
            container
                .querySelector(`input[name="${name}"]`)
                ?.getAttribute("value");

        expect(hiddenValue("fi-text-artwork")).toBe(
            `${artwork.title}, ${artwork.year}`,
        );
        expect(hiddenValue("fi-text-price")).toBe("");

        await userEvent.click(screen.getAllByRole("radio")[1]);

        expect(hiddenValue("fi-text-price")).toBe("€320");
    });

    it("hides the spam trap from people", () => {
        const { container } = renderRequestForm();
        const trap = container.querySelector('input[name="_gotcha"]');

        expect(trap).toHaveAttribute("tabindex", "-1");
        expect(trap?.closest('[aria-hidden="true"]')).not.toBeNull();
    });

    it("submits through the form hook", async () => {
        renderRequestForm();
        await userEvent.click(screen.getAllByRole("radio")[0]);
        await userEvent.type(
            screen.getByRole("textbox", { name: "Name" }),
            "Jane",
        );
        await userEvent.type(
            screen.getByRole("textbox", { name: "Email" }),
            "jane@example.com",
        );

        await userEvent.click(
            screen.getByRole("button", { name: "Send request" }),
        );

        expect(formState.submit).toHaveBeenCalledTimes(1);
    });

    it("shows that the request is being sent", () => {
        formState.status = "sending";
        renderRequestForm();

        expect(
            screen.getByRole("button", { name: "Sending…" }),
        ).toHaveAttribute("aria-disabled", "true");
    });

    it("replaces the fields with a confirmation after sending", () => {
        formState.status = "success";
        renderRequestForm();

        expect(screen.getByRole("status")).toBeInTheDocument();
        expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("offers an email fallback when sending failed", () => {
        formState.status = "error";
        renderRequestForm();

        expect(screen.getByRole("alert")).toHaveTextContent(
            "Your request could not be sent.",
        );
        expect(
            screen.getByRole("link", { name: contactEmail }),
        ).toHaveAttribute(
            "href",
            expect.stringContaining(`mailto:${contactEmail}?subject=`),
        );
    });

    it("links privacy policy and prints page in a new tab", () => {
        renderRequestForm();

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

    it("leaves the prints page link to the panel on larger screens", () => {
        vi.mocked(useMediaQuery).mockReturnValue(true);
        renderRequestForm();

        expect(
            screen.queryByRole("link", { name: "Paper, framing & shipping" }),
        ).not.toBeInTheDocument();
    });

    it("has a submit button", () => {
        renderRequestForm();

        expect(
            screen.getByRole("button", { name: "Send request" }),
        ).toHaveAttribute("type", "submit");
    });
});
