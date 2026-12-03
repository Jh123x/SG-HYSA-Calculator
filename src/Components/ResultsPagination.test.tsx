import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ResultsPagination } from "./ResultsPagination";

const baseProps = {
  pageCount: 3,
  total: 20,
  startIndex: 0,
  endIndex: 9,
  onChange: vi.fn(),
};

describe("ResultsPagination", () => {
  it("announces the visible range and page count", () => {
    render(<ResultsPagination {...baseProps} page={1} />);

    expect(
      screen.getByText("Showing 1–9 of 20 accounts"),
    ).toBeTruthy();
    expect(
      screen.getByRole("navigation", { name: "Results pages" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("button", { name: "Go to page 3" }),
    ).toBeTruthy();
  });

  it("reports page changes to the caller", () => {
    const onChange = vi.fn();
    render(<ResultsPagination {...baseProps} page={1} onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Go to next page" }));
    expect(onChange).toHaveBeenCalledWith(2);

    fireEvent.click(screen.getByRole("button", { name: "Go to page 3" }));
    expect(onChange).toHaveBeenLastCalledWith(3);

    fireEvent.click(screen.getByRole("button", { name: "Go to last page" }));
    expect(onChange).toHaveBeenLastCalledWith(3);
  });

  it("renders nothing when everything fits on one page", () => {
    const { container } = render(
      <ResultsPagination
        page={1}
        pageCount={1}
        total={9}
        startIndex={0}
        endIndex={9}
        onChange={() => {}}
      />,
    );

    expect(container.childElementCount).toBe(0);
  });

  it("supports a custom item label", () => {
    render(
      <ResultsPagination
        {...baseProps}
        page={2}
        startIndex={9}
        endIndex={18}
        itemLabel="results"
      />,
    );

    expect(
      screen.getByText("Showing 10–18 of 20 results"),
    ).toBeTruthy();
  });
});
