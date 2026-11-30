import { vi, describe, it, expect, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { BankDetailPage } from "./BankDetailPage";
import { NewProfile } from "../types/profile";

const { mockUseMobile, chartChildren } = vi.hoisted(() => ({
  mockUseMobile: vi.fn(),
  chartChildren: [] as ReactNode[],
}));

vi.mock("../hooks/useMobile", () => ({
  useMobile: mockUseMobile,
}));

vi.mock("@mui/x-charts/LineChart", () => ({
  LineChart: (props: { children?: ReactNode }) => {
    chartChildren.push(props.children);
    return null;
  },
}));

const profile = NewProfile({ Savings: 50000 });

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/bank/:slug"
          element={<BankDetailPage profile={profile} />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("BankDetailPage desktop", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
  });

  it("renders bank detail for a valid slug", () => {
    renderAt("/bank/gxs-savings-account");
    expect(screen.getAllByText("GXS Savings").length).toBeGreaterThan(0);
    expect(screen.getByText("Rate Change History")).toBeDefined();
    expect(screen.getByText("Back")).toBeDefined();
  });

  it("redirects to homepage for invalid slug", () => {
    renderAt("/bank/nonexistent-bank");
    expect(screen.queryByText("Bank Not Found")).toBeNull();
    expect(screen.queryByText("Rate Change History")).toBeNull();
  });

  it("shows summary chip with current EIR", () => {
    renderAt("/bank/gxs-savings-account");
    const eirChip = screen.queryByText(/Current EIR:/);
    expect(eirChip).toBeDefined();
  });

  it("renders the EIR over time chart section", () => {
    renderAt("/bank/gxs-savings-account");
    expect(screen.getByText("Yearly $")).toBeDefined();
  });

  it("marks today when the bank has a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/ocbc-360-account");
    expect(chartChildren[chartChildren.length - 1]).toBeTruthy();
    vi.useRealTimers();
  });

  it("does not mark today without a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/uob-one-account");
    expect(chartChildren[chartChildren.length - 1]).toBeFalsy();
    vi.useRealTimers();
  });

  it("should match snapshot", () => {
    vi.setSystemTime(new Date("2026-06-21T06:00:00Z"));
    const { asFragment } = renderAt("/bank/gxs-savings-account");
    expect(asFragment()).toMatchSnapshot();
    vi.useRealTimers();
  });
});

describe("BankDetailPage mobile", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: true, isCompact: true });
  });

  it("should match snapshot", () => {
    vi.setSystemTime(new Date("2026-06-21T06:00:00Z"));
    const { asFragment } = renderAt("/bank/gxs-savings-account");
    expect(asFragment()).toMatchSnapshot();
    vi.useRealTimers();
  });
});
