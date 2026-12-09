import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Footer } from "./Footer";
import { expect, it } from "vitest";

const ISSUES_URL = "https://github.com/Jh123x/SG-HYSA-Calculator/issues";

function renderFooter() {
  return render(
    <MemoryRouter>
      <Footer />
    </MemoryRouter>,
  );
}

describe("Footer", () => {
  it("should match snapshot", () => {
    const { asFragment } = renderFooter();
    expect(asFragment()).toMatchSnapshot();
  });

  it("links to the GitHub issues page", () => {
    const { getByRole } = renderFooter();
    const link = getByRole("link", { name: "Report an issue" });
    expect(link.getAttribute("href")).toBe(ISSUES_URL);
  });

  it("links to the legal notice next to the issue link", () => {
    const { getByRole } = renderFooter();
    const link = getByRole("link", { name: "Legal and data notice" });
    expect(link.getAttribute("href")).toBe("/legal");
    expect(link.getAttribute("tabindex")).toBe("0");
  });

  it("shows the affiliation notice", () => {
    const { container } = renderFooter();
    expect(container.textContent).toContain(
      "Not affiliated with, endorsed by or sponsored by any bank listed on this site.",
    );
  });

  it("does not duplicate site navigation in the footer", () => {
    const { getAllByRole } = renderFooter();
    const hrefs = getAllByRole("link").map((link) =>
      link.getAttribute("href"),
    );
    for (const path of [
      "/high-yield-savings-account-singapore",
      "/history",
      "/articles",
      "/faq",
      "/tiers",
      "/optimize",
      "/walkthrough",
    ]) {
      expect(hrefs).not.toContain(path);
    }
  });
});
