import { vi, describe, it, expect, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { BankDetailPage } from "./BankDetailPage";
import { NewProfile } from "@/types/profile";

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

vi.mock("@/hooks/useMobile", () => ({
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

function renderAt(path: string, currentProfile = profile) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route
          path="/bank/:bankId/:accountSegment"
          element={<BankDetailPage profile={currentProfile} />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("BankDetailPage desktop", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
  });

  it("renders bank detail for a valid account route", () => {
    renderAt("/bank/gxs/savings-account");
    expect(
      screen.getByRole("heading", { level: 1 }).textContent,
    ).toContain("GXS Savings");
    expect(screen.getByText("Rate Change History")).toBeDefined();
    expect(screen.getByText("Back")).toBeDefined();
  });

  it("uses the product query as the page H1", () => {
    renderAt("/bank/ocbc/360-account");
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe(
      "OCBC 360 interest rate & calculator",
    );
  });

  it("renders the account-specific intro copy", () => {
    renderAt("/bank/ocbc/360-account");
    expect(
      screen.getByText(/stacks separate bonuses for salary credit/),
    ).toBeTruthy();
  });

  it("shows the MAS licence tier", () => {
    renderAt("/bank/gxs/savings-account");
    expect(screen.getByLabelText("MAS licence tier: Local Bank")).toBeTruthy();
  });

  it("links back to the bank overview", () => {
    renderAt("/bank/gxs/savings-account");
    expect(
      screen.getByRole("link", { name: /All GXS accounts/ }).getAttribute("href"),
    ).toBe("/bank/gxs");
  });

  it("redirects to homepage for invalid slug", () => {
    renderAt("/bank/nonexistent/one-account");
    expect(screen.queryByText("Bank Not Found")).toBeNull();
    expect(screen.queryByText("Rate Change History")).toBeNull();
  });

  it("shows summary chip with current EIR", () => {
    renderAt("/bank/gxs/savings-account");
    const eirChip = screen.queryByText(/Current EIR:/);
    expect(eirChip).toBeDefined();
  });

  it("prompts for age on an age-dependent bank when age is blank", () => {
    renderAt("/bank/dbs/multiplier-account");
    expect(screen.getByText("Set your age to view this EIR")).toBeTruthy();
    expect(
      screen.getByText(/Set your age above to view DBS Multiplier's age-dependent rates/),
    ).toBeTruthy();
    expect(screen.queryByText(/Current EIR:/)).toBeNull();
  });

  it("shows the current EIR once age is entered", () => {
    renderAt(
      "/bank/dbs/multiplier-account",
      NewProfile({ ...profile, Age: 30 }),
    );
    expect(screen.getByText(/Current EIR:/)).toBeTruthy();
  });

  it("renders the EIR over time chart section", () => {
    renderAt("/bank/gxs/savings-account");
    expect(screen.getByText("Yearly $")).toBeDefined();
  });

  it("marks today when the bank has a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/ocbc/360-account");
    expect(chartChildren[chartChildren.length - 1]).toBeTruthy();
    vi.useRealTimers();
  });

  it("does not mark today without a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/uob/one-account");
    expect(chartChildren[chartChildren.length - 1]).toBeFalsy();
    vi.useRealTimers();
  });

  it("uses one series with a diamond marker for the future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/ocbc/360-account");
    const series = chartSeries[chartSeries.length - 1];

    expect(series).toHaveLength(1);
    expect(series[0].label).toBe("OCBC 360");
    expect(series[0].showMark).toBeTypeOf("function");
    expect(series[0].shape).toBe("diamond");

    const data = series[0].data ?? [];
    expect(data).toHaveLength(7);
    expect(data[6]).toBe(data[5]);

    const showMark = series[0].showMark as (params: {
      index: number;
    }) => boolean;
    expect(showMark({ index: 4 })).toBe(false);
    expect(showMark({ index: 5 })).toBe(true);
    vi.useRealTimers();
  });

  it("uses the normal time series without a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/uob/one-account");
    const series = chartSeries[chartSeries.length - 1];
    expect(series).toHaveLength(1);
    expect(series[0].label).toBe("UOB One");
    vi.useRealTimers();
  });

  it("ends the x-axis categories one day after the latest future date", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    renderAt("/bank/ocbc/360-account");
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
    renderAt("/bank/uob/one-account");
    const xAxis = chartXAxes[chartXAxes.length - 1][0];
    expect(xAxis?.data).toBeUndefined();
    expect(xAxis?.max).toEqual(new Date(2026, 11, 1));
    vi.useRealTimers();
  });

  it("switches back to the time axis once the future rate is effective", () => {
    vi.setSystemTime(new Date("2026-12-01T06:00:00Z"));
    renderAt("/bank/ocbc/360-account");

    const xAxis = chartXAxes[chartXAxes.length - 1][0];
    expect(xAxis?.data).toBeUndefined();
    expect(xAxis?.max).toEqual(new Date(2026, 11, 2));

    const series = chartSeries[chartSeries.length - 1];
    expect(series).toHaveLength(1);
    expect(series[0].label).toBe("OCBC 360");
    expect(series[0].data).toBeUndefined();
    expect(series[0].shape).toBeUndefined();
    expect(chartChildren[chartChildren.length - 1]).toBeFalsy();
    expect(screen.getByText(/Current EIR:/)).toBeDefined();
    vi.useRealTimers();
  });

  it("should match snapshot", () => {
    vi.setSystemTime(new Date("2026-06-21T06:00:00Z"));
    const { asFragment } = renderAt("/bank/gxs/savings-account");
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
    const { asFragment } = renderAt("/bank/gxs/savings-account");
    expect(asFragment()).toMatchSnapshot();
    vi.useRealTimers();
  });
});

describe("BankDetailPage non-bank providers", () => {
  beforeEach(() => {
    mockUseMobile.mockReturnValue({ isMobile: false, isCompact: false });
  });

  it("flags a product that is not a MAS-regulated bank", () => {
    renderAt("/bank/chocolate/savings");
    expect(screen.getByLabelText("Not a bank")).toBeTruthy();
    expect(screen.queryByLabelText(/^MAS licence tier:/)).toBeNull();
  });
});
