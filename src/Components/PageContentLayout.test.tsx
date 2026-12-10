import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import {
  PageContentLayout,
  resolveContentColumns,
} from "./PageContentLayout";
import { PAGE_MAX_WIDTH } from "@/consts/layout";

describe("PageContentLayout", () => {
  it("renders a semantic, full-width grid with its children", () => {
    render(
      <PageContentLayout
        component="section"
        aria-labelledby="layout-heading"
        gap={2}
      >
        <h2 id="layout-heading">Layout heading</h2>
        <p>First card</p>
        <p>Second card</p>
      </PageContentLayout>,
    );

    const section = screen.getByRole("region", { name: "Layout heading" });
    expect(section.textContent).toContain("First card");
    expect(section.textContent).toContain("Second card");
  });

  it("resolves fixed and responsive columns", () => {
    expect(resolveContentColumns()).toBe("minmax(0, 1fr)");
    expect(resolveContentColumns(1)).toBe("minmax(0, 1fr)");
    expect(resolveContentColumns(3)).toBe(
      "repeat(3, minmax(0, 1fr))",
    );
    expect(resolveContentColumns({ xs: 1, md: 2 })).toEqual({
      xs: "minmax(0, 1fr)",
      md: "repeat(2, minmax(0, 1fr))",
    });
  });

  it("uses the shared page width by default", () => {
    expect(PAGE_MAX_WIDTH).toBe(1400);
  });
});
