import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { Footer } from "./Footer";
import { expect, it } from "vitest";

describe("Footer", () => {
  it("should match snapshot", () => {
    const { asFragment } = render(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    );
    expect(asFragment()).toMatchSnapshot();
  });
});
