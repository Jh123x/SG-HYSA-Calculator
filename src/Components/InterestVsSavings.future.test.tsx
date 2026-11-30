import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";
import { render } from "@testing-library/react";
import {
  InterestVsSavingsChart,
  type ChartLine,
} from "./InterestVsSavingsChart";
import { NewProfile } from "../types/profile";
import { ResultInterest } from "../types/interest_result";

interface MockChartProps {
  series: Array<{
    dataKey: string;
    id?: string;
    showMark?: boolean;
    shape?: string;
  }>;
}

const { chartProps } = vi.hoisted(() => ({
  chartProps: [] as MockChartProps[],
}));

vi.mock("@mui/x-charts/LineChart", () => ({
  LineChart: (props: MockChartProps) => {
    chartProps.push(props);
    return null;
  },
}));

const profile = NewProfile({ Savings: 100_000 });

const currentLine: ChartLine = {
  dataKey: "bank::current",
  label: "Bank (Current)",
  effectiveDate: "2025-01-01",
  interestFn: () => new ResultInterest(100, 100),
};

const futureLine: ChartLine = {
  dataKey: "bank::future::2026-12-01",
  label: "Bank (2026/12)",
  effectiveDate: "2026-12-01",
  interestFn: () => new ResultInterest(200, 100),
};

describe("InterestVsSavingsChart future styling", () => {
  beforeEach(() => {
    chartProps.length = 0;
    vi.setSystemTime(new Date("2026-11-30T06:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("uses diamond markers only for future lines", () => {
    render(
      <InterestVsSavingsChart
        lines={[currentLine, futureLine]}
        profile={profile}
      />,
    );

    const series = chartProps[chartProps.length - 1].series;
    const current = series.find((s) => s.dataKey === currentLine.dataKey);
    const future = series.find((s) => s.dataKey === futureLine.dataKey);

    expect(current?.showMark).toBe(false);
    expect(current?.shape).toBeUndefined();
    expect(future?.showMark).toBe(true);
    expect(future?.shape).toBe("diamond");
    expect(future?.id).toBe(`${futureLine.dataKey}__future`);
  });
});
