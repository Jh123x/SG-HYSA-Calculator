import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { Layout } from "./Layout";
import { NewProfile } from "./types/profile";

const { mockUseMobile } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
}));

vi.mock("./hooks/useMobile", () => ({
  useMobile: mockUseMobile,
}));

const renderLayout = () =>
  render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route
          element={
            <Layout
              currProfile={NewProfile({})}
              setCurrProfile={() => {}}
              pendingUrlProfile={null}
              onAcceptShared={() => {}}
              onRejectShared={() => {}}
            />
          }
        >
          <Route path="/" element={<div>page content</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );

describe("Layout", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("pins the document to the top on desktop", () => {
    renderLayout();
    vi.spyOn(window, "scrollY", "get").mockReturnValue(49);

    window.dispatchEvent(new Event("scroll"));

    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it("does not pin the document on mobile, where it scrolls normally", () => {
    mockUseMobile.mockReturnValue({ isMobile: true, isCompact: true });
    renderLayout();
    const scrollTo = vi.mocked(window.scrollTo);
    scrollTo.mockClear();
    vi.spyOn(window, "scrollY", "get").mockReturnValue(120);

    window.dispatchEvent(new Event("scroll"));

    expect(scrollTo).not.toHaveBeenCalled();
  });
});
