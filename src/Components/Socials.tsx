import { Article, GitHub, Link, RssFeed } from "@mui/icons-material";
import { ThemeButton } from "./ThemeButton";
import {
  Box,
  IconButton,
  Menu,
  MenuItem,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import { useState } from "react";
import { BLOG_POSTS } from "@/data/blogPosts";
import {
  borderColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";

const BLOG_MENU_ID = "blog-posts-menu";

const Socials = () => {
  const [blogMenuAnchor, setBlogMenuAnchor] = useState<HTMLElement | null>(
    null,
  );
  const blogMenuOpen = blogMenuAnchor !== null;

  return (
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
      <Tooltip title="Blog posts" arrow>
        <IconButton
          aria-label="Blog posts"
          aria-haspopup="menu"
          aria-expanded={blogMenuOpen ? "true" : undefined}
          aria-controls={blogMenuOpen ? BLOG_MENU_ID : undefined}
          onClick={(event) => setBlogMenuAnchor(event.currentTarget)}
          sx={{
            "&:hover": {
              backgroundColor: alpha(primaryColor, 0.15),
              color: primaryColor,
            },
          }}
        >
          <Article />
        </IconButton>
      </Tooltip>
      <Menu
        id={BLOG_MENU_ID}
        anchorEl={blogMenuAnchor}
        open={blogMenuOpen}
        onClose={() => setBlogMenuAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
        transformOrigin={{ vertical: "bottom", horizontal: "center" }}
        slotProps={{
          paper: {
            sx: {
              minWidth: 280,
              maxWidth: 340,
              backgroundColor: surfaceColor,
              border: `1px solid ${borderColor}`,
              mt: -1,
            },
          },
        }}
      >
        {BLOG_POSTS.map((post) => (
          <MenuItem
            key={post.href}
            component="a"
            href={post.href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setBlogMenuAnchor(null)}
            sx={{ display: "block", py: 1, px: 1.5 }}
          >
            <Typography
              sx={{
                fontSize: "0.8rem",
                fontWeight: 500,
                color: textColor,
                whiteSpace: "normal",
              }}
            >
              {post.title}
            </Typography>
            <Typography
              sx={{
                fontSize: "0.7rem",
                color: mutedColor,
                whiteSpace: "normal",
              }}
            >
              {post.dateLabel} · {post.summary}
            </Typography>
          </MenuItem>
        ))}
      </Menu>
      <ThemeButton
        href="https://github.com/jh123x/SG-HYSA-Calculator"
        tooltip="GitHub repository"
        ariaLabel="GitHub repository"
      >
        <GitHub />
      </ThemeButton>
    </Box>
  );
};

export default Socials;
