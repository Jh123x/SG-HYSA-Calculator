import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const { mockUseMediaQuery } = vi.hoisted(() => ({
  mockUseMediaQuery: vi.fn(),
}));

vi.mock("@mui/material", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@mui/material")>();
  return { ...actual, useMediaQuery: mockUseMediaQuery };
});

import { MobileProvider, useMobile } from "./useMobile";

const NARROW = "(max-width:900px)";
const COMPACT = "(max-width:600px)";
const TOUCH_LANDSCAPE =
  "(orientation: landscape) and (max-height: 500px) and (pointer: coarse)";
const SHORT_LANDSCAPE = "(orientation: landscape) and (max-height: 500px)";

function Probe() {
  const { isMobile, isCompact, isShortLandscape } = useMobile();
  return (
    <div
      data-testid="flags"
      data-mobile={String(isMobile)}
      data-compact={String(isCompact)}
      data-short={String(isShortLandscape)}
    />
  );
}

function setViewport({
  narrow,
  compact,
  touchLandscape,
  shortLandscape,
}: {
  narrow: boolean;
  compact: boolean;
  touchLandscape: boolean;
  shortLandscape: boolean;
}) {
  mockUseMediaQuery.mockImplementation((query: string) => {
    if (query === NARROW) return narrow;
    if (query === COMPACT) return compact;
    // Check the touch query first: it also contains "orientation".
    if (query === TOUCH_LANDSCAPE) return touchLandscape;
    if (query === SHORT_LANDSCAPE) return shortLandscape;
    return false;
  });
}

function renderFlags() {
  render(
    <MobileProvider>
      <Probe />
    </MobileProvider>,
  );
  return screen.getByTestId("flags");
}

describe("MobileProvider", () => {
  it("treats a large phone in landscape as mobile and compact", () => {
    // A 932×430 iPhone is wider than the old 900px breakpoint, so width
    // alone used to give it the desktop layout.
    setViewport({
      narrow: false,
      compact: false,
      touchLandscape: true,
      shortLandscape: true,
    });

    const flags = renderFlags();
    expect(flags.dataset.mobile).toBe("true");
    expect(flags.dataset.compact).toBe("true");
    expect(flags.dataset.short).toBe("true");
  });

  it("keeps a portrait phone on the normal mobile path", () => {
    setViewport({
      narrow: true,
      compact: true,
      touchLandscape: false,
      shortLandscape: false,
    });

    const flags = renderFlags();
    expect(flags.dataset.mobile).toBe("true");
    expect(flags.dataset.compact).toBe("true");
    expect(flags.dataset.short).toBe("false");
  });

  it("keeps desktop windows on the desktop path", () => {
    setViewport({
      narrow: false,
      compact: false,
      touchLandscape: false,
      shortLandscape: false,
    });

    const flags = renderFlags();
    expect(flags.dataset.mobile).toBe("false");
    expect(flags.dataset.compact).toBe("false");
    expect(flags.dataset.short).toBe("false");
  });

  it("queries the pointer type so short desktop windows stay desktop", () => {
    setViewport({
      narrow: false,
      compact: false,
      touchLandscape: false,
      shortLandscape: true,
    });

    const flags = renderFlags();
    expect(flags.dataset.mobile).toBe("false");
    expect(mockUseMediaQuery).toHaveBeenCalledWith(TOUCH_LANDSCAPE);
    expect(mockUseMediaQuery).toHaveBeenCalledWith(SHORT_LANDSCAPE);
  });
});
