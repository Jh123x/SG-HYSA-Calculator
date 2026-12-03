import { beforeEach, describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { NotFoundPage } from "./NotFoundPage";
import { NOT_FOUND_TITLE } from "@/seo/site";

beforeEach(() => {
  document.head.innerHTML = '<meta name="robots" content="index, follow" />';
});

describe("NotFoundPage", () => {
  it("renders one page heading and links back into the site", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/does-not-exist"]}>
        <NotFoundPage />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeTruthy();
    expect(container.querySelectorAll("h1")).toHaveLength(1);
    expect(screen.getByText("/does-not-exist")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: "Compare savings accounts" }).getAttribute("href"),
    ).toBe("/");
  });

  it("marks the missing page noindex", () => {
    render(
      <MemoryRouter initialEntries={["/does-not-exist"]}>
        <NotFoundPage />
      </MemoryRouter>,
    );

    expect(document.title).toBe(NOT_FOUND_TITLE);
    expect(
      document.head.querySelector('meta[name="robots"]')?.getAttribute("content"),
    ).toBe("noindex, follow");
  });
});
