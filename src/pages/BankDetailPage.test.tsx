import { vi, describe, it, expect, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { BankDetailPage } from "./BankDetailPage";
import { NewProfile } from "../types/profile";

const { mockUseMobile, chartChildren, chartXAxes, chartSeries } = vi.hoisted(
  () => ({
    mockUseMobile: vi.fn(),
    chartChildren: [] as ReactNode[],
    chartXAxes: [] as Array<Array<{ max?: Date; data?: string[] }>>,
    chartSeries: [] as Array<
      Array<{
        id?: string;
        label?: string;
        showMark?: unknown;
        shape?: string;
        data?: Array<number | null>;
      }>
    >,
  }),
);

vi.mock("../hooks/useMobile", () => ({
  useMobile: mockUseMobile,
}));

vi.mock("@mui/x-charts/LineChart", () => ({
  LineChart: (props: {
    children?: ReactNode;
    xAxis?: Array<{ max?: Date; data?: string[] }>;
    series?: Array<{
      id?: string;
      label?: string;
      showMark?: unknown;
      shape?: string;
      data?: Array<number | null>;
    }>;
  }) => {
    chartChildren.push(props.children);
    chartXAxes.push(props.xAxis ?? []);
    chartSeries.push(props.series ?? []);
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

  it("splits current and future rates into separate series", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/ocbc-360-account");
    const series = chartSeries[chartSeries.length - 1];
    expect(series.map((s) => s.id)).toEqual(["current", "future"]);
    expect(series.map((s) => s.label)).toEqual([
      "OCBC 360 (Current)",
      "OCBC 360 (2026/12)",
    ]);
    expect(series[0].showMark).toBeTypeOf("function");
    expect(series[1].showMark).toBeTypeOf("function");
    expect(series[1].shape).toBe("diamond");

    // Current rate stays solid until the future date; the dotted series
    // starts only at the future date.
    const current = series[0].data ?? [];
    const future = series[1].data ?? [];
    expect(current[4]).toBe(current[5]);
    expect(current[6]).toBeNull();
    expect(future.slice(0, 5)).toEqual([null, null, null, null, null]);
    expect(future[5]).not.toBeNull();
    expect(future[6]).toBe(future[5]);
    vi.useRealTimers();
  });

  it("uses a single current series without a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/uob-one-account");
    const series = chartSeries[chartSeries.length - 1];
    expect(series).toHaveLength(1);
    expect(series[0].label).toBe("UOB One");
    vi.useRealTimers();
  });

  it("ends the x-axis categories one day after the latest future date", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/ocbc-360-account");
    const xAxis = chartXAxes[chartXAxes.length - 1];
    expect(xAxis[0]?.data).toEqual([
      "01/07/25",
      "01/08/25",
      "01/05/26",
      "01/08/26",
      "30/11/26",
      "01/12/26",
      "02/12/26",
    ]);
    expect(xAxis[0]?.max).toBeUndefined();
    vi.useRealTimers();
  });

  it("keeps the normal time axis without a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/uob-one-account");
    const xAxis = chartXAxes[chartXAxes.length - 1][0];
    expect(xAxis?.data).toBeUndefined();
    expect(xAxis?.max).toEqual(new Date(2026, 11, 1));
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
