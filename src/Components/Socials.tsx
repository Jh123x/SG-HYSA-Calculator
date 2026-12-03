import { Article, GitHub, Link, RssFeed } from "@mui/icons-material";
import { ThemeButton } from "./ThemeButton";
import { Box } from "@mui/material";

const Socials = () => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      gap: 0.5,
    }}
  >
    <ThemeButton
      href="https://jh123x.com"
      tooltip="Jh123x personal website"
      ariaLabel="Jh123x personal website"
    >
      <Link />
    </ThemeButton>
    <ThemeButton href="/sitemap.xml" tooltip="Sitemap" ariaLabel="Sitemap">
      <RssFeed />
    </ThemeButton>
    <ThemeButton
      href="https://jh123x.com/blog/2024/high-yield-saving-accounts/"
      tooltip="High-yield savings blog post"
      ariaLabel="High-yield savings blog post"
    >
      <Article />
    </ThemeButton>
    <ThemeButton
      href="https://github.com/jh123x/SG-HYSA-Calculator"
      tooltip="GitHub repository"
      ariaLabel="GitHub repository"
    >
      <GitHub />
    </ThemeButton>
  </Box>
);

export default Socials;
