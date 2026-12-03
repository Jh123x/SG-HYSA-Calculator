import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { usePagination } from "./usePagination";

const ITEMS = ["a", "b", "c", "d", "e"];

const renderPagination = (
  overrides: { list?: string[]; resetKey?: string } = {},
) =>
  renderHook(
    ({ list, resetKey }: { list: string[]; resetKey?: string }) =>
      usePagination(list, { pageSize: 2, resetKey }),
    {
      initialProps: {
        list: overrides.list ?? ITEMS,
        resetKey: overrides.resetKey ?? "eir",
      } as { list: string[]; resetKey?: string },
    },
  );

describe("usePagination", () => {
  it("slices the first page and reports its range", () => {
    const { result } = renderPagination();

    expect(result.current.page).toBe(1);
    expect(result.current.pageCount).toBe(3);
    expect(result.current.total).toBe(5);
    expect(result.current.startIndex).toBe(0);
    expect(result.current.endIndex).toBe(2);
    expect(result.current.pageItems).toEqual(["a", "b"]);
  });

  it("navigates with next/previous/first/last and clamps at the edges", () => {
    const { result } = renderPagination();

    act(() => result.current.next());
    expect(result.current.page).toBe(2);
    expect(result.current.pageItems).toEqual(["c", "d"]);

    act(() => result.current.next());
    act(() => result.current.next());
    expect(result.current.page).toBe(3);
    expect(result.current.pageItems).toEqual(["e"]);

    act(() => result.current.previous());
    expect(result.current.page).toBe(2);

    act(() => result.current.first());
    act(() => result.current.previous());
    expect(result.current.page).toBe(1);

    act(() => result.current.last());
    expect(result.current.page).toBe(3);
  });

  it("clamps the page when the result list shrinks", () => {
    const { result, rerender } = renderPagination();

    act(() => result.current.last());
    expect(result.current.page).toBe(3);

    rerender({ list: ["a"], resetKey: "eir" });
    expect(result.current.page).toBe(1);
    expect(result.current.pageCount).toBe(1);
    expect(result.current.pageItems).toEqual(["a"]);
  });

  it("returns to page one when resetKey changes", () => {
    const { result, rerender } = renderPagination();

    act(() => result.current.last());
    expect(result.current.page).toBe(3);

    rerender({ list: ITEMS, resetKey: "name" });
    expect(result.current.page).toBe(1);
    expect(result.current.startIndex).toBe(0);
  });

  it("handles an empty result list", () => {
    const { result } = renderPagination({ list: [] });

    expect(result.current.page).toBe(1);
    expect(result.current.pageCount).toBe(1);
    expect(result.current.pageItems).toEqual([]);
    expect(result.current.startIndex).toBe(0);
    expect(result.current.endIndex).toBe(0);
  });
});
