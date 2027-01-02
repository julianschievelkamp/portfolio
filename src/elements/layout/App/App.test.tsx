import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useMediaQuery } from "hooks/useMediaQuery";
import { useStore } from "hooks/useStore";

import App from "./App";

vi.mock("hooks/useMediaQuery", () => ({ useMediaQuery: vi.fn() }));
vi.mock("elements/layout/App/Sidebar/Sidebar", () => ({
    default: () => <aside />,
}));
vi.mock("elements/layout/App/Header/Header", () => ({
    default: () => <header />,
}));

const page = {
    name: "Test",
    title: "Test heading",
    description: "Test description",
    path: "/test",
    element: null,
};

describe("App", () => {
    beforeEach(() => {
        useStore.setState({ sidebarOpen: false, lightboxOpen: false });
        vi.mocked(useMediaQuery).mockReturnValue(false);
    });

    it("renders exactly one h1 with the page heading inside main", () => {
        render(
            <App page={page}>
                <p>Content</p>
            </App>,
        );

        const headings = screen.getAllByRole("heading", { level: 1 });

        expect(headings).toHaveLength(1);
        expect(headings[0]).toHaveTextContent("Test heading");
        expect(screen.getByRole("main")).toContainElement(headings[0]);
        expect(screen.getByRole("main")).toContainElement(
            screen.getByText("Content"),
        );
    });

    it("prefers the given heading over the page title", () => {
        render(
            <App heading="Artwork heading" page={page}>
                <p>Content</p>
            </App>,
        );

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
            "Artwork heading",
        );
    });

    it.each([
        {
            name: "sidebar closed on mobile",
            sidebar: false,
            lightbox: false,
            desktop: false,
            inert: false,
        },
        {
            name: "sidebar open on desktop",
            sidebar: true,
            lightbox: false,
            desktop: true,
            inert: false,
        },
        {
            name: "sidebar open on mobile",
            sidebar: true,
            lightbox: false,
            desktop: false,
            inert: true,
        },
        {
            name: "lightbox open",
            sidebar: false,
            lightbox: true,
            desktop: true,
            inert: true,
        },
    ])(
        "sets inert on the page to $inert with $name",
        ({ desktop, inert, lightbox, sidebar }) => {
            useStore.setState({ sidebarOpen: sidebar, lightboxOpen: lightbox });
            vi.mocked(useMediaQuery).mockReturnValue(desktop);
            render(
                <App page={page}>
                    <p>Content</p>
                </App>,
            );

            const main = screen.getByRole("main", { hidden: true });

            if (inert) {
                expect(main).toHaveAttribute("inert");
            } else {
                expect(main).not.toHaveAttribute("inert");
            }
        },
    );
});
