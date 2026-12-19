import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useStore } from "hooks/useStore";

import Navigation from "./Navigation";

vi.mock("data/contentData", () => ({
    contentData: { sidebar: { work: "WORK", legal: "LEGAL" } },
}));
vi.mock("data/navigationData", () => {
    const imprint = {
        name: "Imprint",
        title: "Imprint",
        description: "Imprint",
        path: "/imprint",
    };
    const privacy = {
        name: "Privacy",
        title: "Privacy",
        description: "Privacy",
        path: "/privacy",
    };

    return {
        pages: {
            home: {
                name: "Home",
                title: "Home",
                description: "Home",
                path: "/",
                element: null,
            },
            about: {
                name: "About",
                title: "About",
                description: "About",
                path: "/about",
                element: null,
            },
            imprint,
            privacy,
        },
        // Deliberately in a different order than in pages
        legalPages: [privacy, imprint],
    };
});

const home = {
    name: "Home",
    title: "Home",
    description: "Home",
    path: "/",
    element: null,
};

describe("Navigation", () => {
    beforeEach(() => {
        useStore.setState({ sidebarOpen: true });
    });

    it("renders a link for every page", () => {
        render(<Navigation page={home} />);

        expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute(
            "href",
            "/",
        );
        expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
            "href",
            "/about",
        );
    });

    it("marks only the active page", () => {
        render(<Navigation page={home} />);

        const active = screen.getByRole("link", { name: "Home" });
        const inactive = screen.getByRole("link", { name: "About" });

        expect(active).toHaveAttribute("aria-current", "page");
        expect(inactive).not.toHaveAttribute("aria-current");
        expect(within(active).getByText("Home")).toHaveStyle(
            "font-weight: 700",
        );
        expect(within(inactive).getByText("About")).not.toHaveStyle(
            "font-weight: 700",
        );
    });

    it("closes the sidebar when a page is clicked", async () => {
        render(<Navigation page={home} />);

        await userEvent.click(screen.getByRole("link", { name: "About" }));

        expect(useStore.getState().sidebarOpen).toBe(false);
    });

    it("renders work pages and legal pages as two lists", () => {
        render(<Navigation page={home} />);

        const lists = screen.getAllByRole("list");

        expect(lists).toHaveLength(2);
        expect(within(lists[0]).getAllByRole("listitem")).toHaveLength(2);
        expect(within(lists[1]).getAllByRole("listitem")).toHaveLength(2);
    });

    it("labels both lists with their section titles", () => {
        render(<Navigation page={home} />);

        expect(screen.getByRole("list", { name: "WORK" })).toBeInTheDocument();
        expect(screen.getByRole("list", { name: "LEGAL" })).toBeInTheDocument();
    });

    it("keeps the order of the legal pages", () => {
        render(<Navigation page={home} />);

        const legal = within(screen.getByRole("list", { name: "LEGAL" }));

        expect(
            legal.getAllByRole("link").map((link) => link.textContent),
        ).toEqual(["Privacy", "Imprint"]);
    });

    it("lists legal pages only in their own section", () => {
        render(<Navigation page={home} />);

        expect(
            within(screen.getByRole("list", { name: "WORK" })).queryByRole(
                "link",
                { name: "Imprint" },
            ),
        ).not.toBeInTheDocument();
        expect(
            within(screen.getByRole("list", { name: "LEGAL" })).getByRole(
                "link",
                { name: "Imprint" },
            ),
        ).toHaveAttribute("href", "/imprint");
    });

    it("marks an active legal page", () => {
        render(
            <Navigation
                page={{
                    name: "Imprint",
                    title: "Imprint",
                    description: "Imprint",
                    path: "/imprint",
                }}
            />,
        );

        expect(screen.getByRole("link", { name: "Imprint" })).toHaveAttribute(
            "aria-current",
            "page",
        );
    });
});
