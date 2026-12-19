import { act, renderHook } from "@testing-library/react";
import type { FormEvent } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { printRequestEndpoint } from "data/siteData";
import { useStore } from "hooks/useStore";

import { usePrintRequestForm } from "./usePrintRequestForm";

const createSubmitEvent = () => {
    const form = document.createElement("form");
    const input = document.createElement("input");
    input.name = "fi-sender-email";
    input.value = "mail@example.com";
    form.append(input);

    return {
        currentTarget: form,
        preventDefault: vi.fn(),
    } as unknown as FormEvent<HTMLFormElement>;
};

describe("usePrintRequestForm", () => {
    const fetchMock = vi.fn<typeof fetch>();

    beforeEach(() => {
        vi.stubGlobal("fetch", fetchMock);
        useStore.setState({ printRequestOpen: true });
    });

    afterEach(() => {
        fetchMock.mockReset();
        vi.unstubAllGlobals();
    });

    it("starts idle", () => {
        const { result } = renderHook(() => usePrintRequestForm());

        expect(result.current.status).toBe("idle");
    });

    it("posts the form data to the form service", async () => {
        fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
        const { result } = renderHook(() => usePrintRequestForm());
        const event = createSubmitEvent();

        await act(() => result.current.submit(event));

        expect(event.preventDefault).toHaveBeenCalled();
        const [url, init] = fetchMock.mock.calls[0];
        expect(url).toBe(printRequestEndpoint);
        expect(init?.method).toBe("POST");
        expect((init?.body as FormData).get("fi-sender-email")).toBe(
            "mail@example.com",
        );
    });

    it("is sending until the service answers", async () => {
        let respond: (response: Response) => void = () => {};
        fetchMock.mockReturnValue(
            new Promise((resolve) => {
                respond = resolve;
            }),
        );
        const { result } = renderHook(() => usePrintRequestForm());

        let request: Promise<void> = Promise.resolve();
        act(() => {
            request = result.current.submit(createSubmitEvent());
        });

        expect(result.current.status).toBe("sending");

        await act(async () => {
            respond(new Response(null, { status: 200 }));
            await request;
        });

        expect(result.current.status).toBe("success");
    });

    it("sends only once while a request is running", async () => {
        fetchMock.mockReturnValue(new Promise(() => {}));
        const { result } = renderHook(() => usePrintRequestForm());

        act(() => {
            void result.current.submit(createSubmitEvent());
            void result.current.submit(createSubmitEvent());
        });

        expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    it("reports an error when the service rejects the request", async () => {
        fetchMock.mockResolvedValue(new Response(null, { status: 429 }));
        const { result } = renderHook(() => usePrintRequestForm());

        await act(() => result.current.submit(createSubmitEvent()));

        expect(result.current.status).toBe("error");
    });

    it("reports an error when the network fails", async () => {
        fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
        const { result } = renderHook(() => usePrintRequestForm());

        await act(() => result.current.submit(createSubmitEvent()));

        expect(result.current.status).toBe("error");
    });

    it("starts over when the dialog is opened again", async () => {
        fetchMock.mockResolvedValue(new Response(null, { status: 200 }));
        const { result } = renderHook(() => usePrintRequestForm());
        await act(() => result.current.submit(createSubmitEvent()));

        act(() => useStore.setState({ printRequestOpen: false }));
        expect(result.current.status).toBe("success");

        act(() => useStore.setState({ printRequestOpen: true }));
        expect(result.current.status).toBe("idle");
    });
});
