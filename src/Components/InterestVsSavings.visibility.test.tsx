import { act } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  InterestVsSavingsChart,
  type ChartLine,
} from "./InterestVsSavingsChart";
import { NewProfile } from "../types/profile";
import { ResultInterest } from "../types/interest_result";

interface HiddenItem {
  type: "line";
  seriesId: string;
}

interface MockChartProps {
  hiddenItems?: HiddenItem[];
  onHiddenItemsChange?: (items: HiddenItem[]) => void;
  series: Array<{ id?: string }>;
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

const profile = NewProfile({});

const lines: ChartLine[] = ["a", "b", "c"].map((key) => ({
  dataKey: `bank-${key}`,
  label: `Bank ${key.toUpperCase()}`,
  effectiveDate: "2020-01-01",
  interestFn: () => new ResultInterest(100, 100),
}));

const latestProps = () => chartProps[chartProps.length - 1];
const hiddenIds = () =>
  (latestProps().hiddenItems ?? []).map((item) => item.seriesId);
const button = (name: string) => screen.getByRole("button", { name });

describe("InterestVsSavingsChart series visibility", () => {
  beforeEach(() => {
    chartProps.length = 0;
  });

  it("shows every series by default", () => {
    render(<InterestVsSavingsChart lines={lines} profile={profile} />);

    expect(hiddenIds()).toEqual([]);
    expect(button("Select all")).toHaveProperty("disabled", true);
    expect(button("Deselect all")).toHaveProperty("disabled", false);
  });

  it("hides every series and restores them with the controls", () => {
    render(<InterestVsSavingsChart lines={lines} profile={profile} />);

    fireEvent.click(button("Deselect all"));

    expect(hiddenIds()).toEqual(lines.map((line) => line.dataKey));
    expect(button("Select all")).toHaveProperty("disabled", false);
    expect(button("Deselect all")).toHaveProperty("disabled", true);

    fireEvent.click(button("Select all"));

    expect(hiddenIds()).toEqual([]);
    expect(button("Select all")).toHaveProperty("disabled", true);
  });

  it("keeps the controls in sync with legend toggles", () => {
    render(<InterestVsSavingsChart lines={lines} profile={profile} />);

    const onChange = latestProps().onHiddenItemsChange;
    act(() => {
      onChange?.([{ type: "line", seriesId: lines[1].dataKey }]);
    });

    expect(hiddenIds()).toEqual([lines[1].dataKey]);
    expect(button("Select all")).toHaveProperty("disabled", false);

    act(() => {
      onChange?.(lines.map((line) => ({ type: "line", seriesId: line.dataKey })));
    });

    expect(button("Deselect all")).toHaveProperty("disabled", true);
  });

  it("omits the controls when there is nothing to toggle", () => {
    render(<InterestVsSavingsChart lines={[lines[0]]} profile={profile} />);

    expect(screen.queryByRole("button", { name: "Select all" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Deselect all" })).toBeNull();
  });
});
