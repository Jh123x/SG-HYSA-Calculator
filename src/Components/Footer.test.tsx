import { render } from "@testing-library/react";
import { Footer } from "./Footer";
import { expect, it } from "vitest";

const ISSUES_URL = "https://github.com/Jh123x/SG-HYSA-Calculator/issues";

describe("Footer", () => {
  it("should match snapshot", () => {
    const { asFragment } = render(<Footer />);
    expect(asFragment()).toMatchSnapshot();
  });

  it("links to the GitHub issues page", () => {
    const { getByRole } = render(<Footer />);
    const link = getByRole("link", { name: "Report an issue" });
    expect(link.getAttribute("href")).toBe(ISSUES_URL);
  });
});
