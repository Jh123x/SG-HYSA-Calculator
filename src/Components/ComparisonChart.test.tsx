import { vi, describe, it, expect, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { ComparisonChart } from "./ComparisonChart";
import { NewProfile } from "../types/profile";
import { ALL_SLUGS } from "../logic/slugs";
import { bankInfo } from "../logic/constants";

interface MockChartProps {
  series: Array<{ dataKey: string; label: string }>;
  dataset: Array<Record<string, unknown>>;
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
        selectedBanks={ALL_SLUGS}
        profile={profile}
        chartMode="yearly"
      />,
    );

    const props = chartProps[chartProps.length - 1];
    expect(props.series).toHaveLength(ALL_SLUGS.length);
    expect(props.series.map((s) => s.label)).toEqual(
      ALL_SLUGS.map((slug) => bankInfo[slug].name),
    );
  });

  it("uses yearly-interest data keys in yearly mode", () => {
    render(
      <ComparisonChart
        selectedBanks={ALL_SLUGS}
        profile={profile}
        chartMode="yearly"
      />,
    );

    const props = chartProps[chartProps.length - 1];
    expect(
      props.series.every((s) => s.dataKey.endsWith("_yearlyInterest")),
    ).toBe(true);
  });

  it("uses EIR data keys in EIR mode", () => {
    render(
      <ComparisonChart
        selectedBanks={ALL_SLUGS}
        profile={profile}
        chartMode="eir"
      />,
    );

    const props = chartProps[chartProps.length - 1];
    expect(props.series.every((s) => s.dataKey.endsWith("_eir"))).toBe(true);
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
