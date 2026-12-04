import { afterEach, describe, expect, it, vi } from "vitest";
import { replaceUrl } from "./browserHistory";

describe("replaceUrl", () => {
    afterEach(() => {
        delete window.__hysaNativeReplaceState;
        vi.restoreAllMocks();
    });

    it("uses the native History API captured before GTM loaded", () => {
        const nativeReplaceState = vi.fn();
        window.__hysaNativeReplaceState = nativeReplaceState;
        const wrappedReplaceState = vi.spyOn(window.history, "replaceState");

        replaceUrl("/?Savings=250000");

        expect(nativeReplaceState).toHaveBeenCalledWith(
            null,
            "",
            "/?Savings=250000",
        );
        expect(wrappedReplaceState).not.toHaveBeenCalled();
    });

    it("falls back to history.replaceState when the native reference is absent", () => {
        const wrappedReplaceState = vi
            .spyOn(window.history, "replaceState")
            .mockImplementation(() => {});

        replaceUrl("/faq");

        expect(wrappedReplaceState).toHaveBeenCalledWith(null, "", "/faq");
    });
});
