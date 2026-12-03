import { fireEvent, render, screen } from "@testing-library/react";
import { expect, describe, it } from "vitest";
import Socials from "./Socials";
import { BLOG_POSTS } from "@/data/blogPosts";

describe("Socials", () => {
  it("should match snapshot", () => {
    const { asFragment } = render(<Socials />);
    expect(asFragment()).toMatchSnapshot();
  });

  it("lists every blog post in the blog menu", () => {
    render(<Socials />);
    fireEvent.click(screen.getByRole("button", { name: "Blog posts" }));

    expect(BLOG_POSTS.length).toBeGreaterThan(1);
    for (const post of BLOG_POSTS) {
      const link = screen.getByText(post.title).closest("a");
      expect(link?.getAttribute("href")).toBe(post.href);
      expect(link?.getAttribute("target")).toBe("_blank");
    }
  });
});
