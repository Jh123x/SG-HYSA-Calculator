import { vi, describe, it, expect, beforeEach } from "vitest";
import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { ComparisonChart } from "./ComparisonChart";
import { NewProfile } from "@/types/profile";
import { bankRegistry } from "@/banks";

interface MockChartProps {
  series: Array<{ dataKey: string; label: string }>;
  dataset: Array<Record<string, unknown>>;
  xAxis: Array<{
    max?: Date;
    height?: number;
    valueFormatter?: (value: Date | number | string) => string;
  }>;
  children?: ReactNode;
}

const { chartProps } = vi.hoisted(() => ({
  chartProps: [] as MockChartProps[],
}));

// The real chart renders SVG paths whose floating-point coordinates vary
// across environments. Capture its props instead so the test asserts the
// series configuration deterministically.
vi.mock("@mui/x-charts/LineChart", () => ({
  LineChart: (props: MockChartProps) => {
    chartProps.push(props);
    return null;
  },
}));

const profile = NewProfile({
  Savings: 150_000,
  Spending: 500,
  Salary: 1000,
});

describe("Comparison Chart", () => {
  beforeEach(() => {
    chartProps.length = 0;
  });

  it("renders one series per selected bank", () => {
    render(
      <ComparisonChart
        selectedBanks={bankRegistry.accountSlugs}
        profile={profile}
        chartMode="yearly"
      />,
    );

    const props = chartProps[chartProps.length - 1];
    expect(props.series).toHaveLength(bankRegistry.accountSlugs.length);
    expect(props.series.map((s) => s.label)).toEqual(
      bankRegistry.accountSlugs.map((slug) => bankRegistry.requireAccount(slug).name),
    );
  });

  it("uses yearly-interest data keys in yearly mode", () => {
    render(
      <ComparisonChart
        selectedBanks={bankRegistry.accountSlugs}
        profile={profile}
        chartMode="yearly"
      />,
    );

    const props = chartProps[chartProps.length - 1];
    expect(
      props.series.every((s) => s.dataKey.endsWith("_yearlyInterest")),
    ).toBe(true);
  });

  it("formats the time axis with compact month/year labels", () => {
    render(
      <ComparisonChart
        selectedBanks={["uob-one-account", "ocbc-360-account"]}
        profile={profile}
        chartMode="yearly"
      />,
    );

    const axis = chartProps[chartProps.length - 1].xAxis[0];
    expect(axis.height).toBe(64);
    expect(axis.valueFormatter?.(new Date(2026, 11, 1))).toBe("Dec 2026");
    expect(axis.valueFormatter?.("2026-01-01")).toBe("Jan 2026");
  });

  it("uses EIR data keys in EIR mode", () => {
    render(
      <ComparisonChart
        selectedBanks={bankRegistry.accountSlugs}
        profile={profile}
        chartMode="eir"
      />,
    );

    const props = chartProps[chartProps.length - 1];
    expect(props.series.every((s) => s.dataKey.endsWith("_eir"))).toBe(true);
  });

  it("marks today when a selected bank has a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    render(
      <ComparisonChart
        selectedBanks={["ocbc-360-account"]}
        profile={profile}
        chartMode="yearly"
      />,
    );

    const props = chartProps[chartProps.length - 1];
    expect(props.children).toBeTruthy();
    vi.useRealTimers();
  });

  it("does not mark today without a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    render(
      <ComparisonChart
        selectedBanks={["uob-one-account"]}
        profile={profile}
        chartMode="yearly"
      />,
    );

    const props = chartProps[chartProps.length - 1];
    expect(props.children).toBeFalsy();
    vi.useRealTimers();
  });

  it("extends the x-axis one day past a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    render(
      <ComparisonChart
        selectedBanks={["ocbc-360-account"]}
        profile={profile}
        chartMode="yearly"
      />,
    );

    const props = chartProps[chartProps.length - 1];
    expect(props.xAxis[0].max).toEqual(new Date(2026, 11, 2));
    vi.useRealTimers();
  });

  it("extends the x-axis one day past today without a future rate", () => {
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
    render(
      <ComparisonChart
        selectedBanks={["uob-one-account"]}
        profile={profile}
        chartMode="yearly"
      />,
    );

    const props = chartProps[chartProps.length - 1];
    expect(props.xAxis[0].max).toEqual(new Date(2026, 11, 1));
    vi.useRealTimers();
  });

  it("shows a message when no banks are selected", () => {
    render(
      <ComparisonChart
        selectedBanks={[]}
        profile={profile}
        chartMode="yearly"
      />,
    );

    expect(
      screen.getByText("Select banks above to compare their rate history."),
    ).toBeDefined();
    expect(chartProps).toHaveLength(0);
  });
});
