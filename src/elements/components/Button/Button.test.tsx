import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import Button from "./Button";

describe("Button", () => {
    it("calls onClick on click", async () => {
        const onClick = vi.fn();
        render(<Button onClick={onClick}>Open</Button>);

        await userEvent.click(screen.getByRole("button"));

        expect(onClick).toHaveBeenCalledTimes(1);
    });
});
