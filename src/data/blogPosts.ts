export interface BlogPost {
  title: string;
  href: string;
  dateLabel: string;
  summary: string;
}

/**
 * Blog posts about this project, newest first.
 *
 * `src/Components/Socials.tsx` renders these in the footer "Blog posts" menu
 * and the README lists the same entries. Keep the two in sync when adding a
 * post.
 */
export const BLOG_POSTS: BlogPost[] = [
  {
    title: "Making the HYSA Calculator explain itself",
    href: "https://jh123x.com/blog/2026/making-the-hysa-calculator-explain-itself/",
    dateLabel: "Dec 2026",
    summary:
      "How the narrated walkthrough tours are generated from encoded flows and kept in sync with the app.",
  },
  {
    title: "Making the HYSA Calculator suggest the next step",
    href: "https://jh123x.com/blog/2026/making-the-hysa-calculator-suggest-the-next-step/",
    dateLabel: "Dec 2026",
    summary:
      "How the Optimize page finds the next worthwhile move for your profile and prices what it costs.",
  },
  {
    title: "A look at high yield saving accounts in Singapore",
    href: "https://jh123x.com/blog/2024/high-yield-saving-accounts/",
    dateLabel: "2024",
    summary:
      "The original write-up of the account conditions and rates that the calculator compares.",
  },
];
