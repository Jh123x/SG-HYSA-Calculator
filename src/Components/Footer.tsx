import { Box, Button, Typography } from "@mui/material";
import { useNavigate } from "react-router";
import { mutedColor, borderColor, primaryColor } from "../consts/theme";
import { prefetchRoute } from "../data/prefetch";
import Socials from "./Socials";

export const Footer = () => {
  const navigate = useNavigate();

  return (
    <Box
      component="footer"
      sx={{
        height: 40,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 1.5,
        px: { xs: 2, sm: 3 },
        borderTop: `1px solid ${borderColor}`,
        flexShrink: 0,
      }}
    >
      <Typography sx={{ fontSize: "0.7rem", color: mutedColor }}>
        © Jh123x {new Date().getFullYear()}
      </Typography>
      <Button
        size="small"
        onClick={() => navigate("/optimize")}
        onMouseEnter={() => prefetchRoute("/optimize")}
        sx={{
          color: mutedColor,
          fontSize: "0.7rem",
          fontWeight: 500,
          textTransform: "none",
          minWidth: 0,
          py: 0,
          "&:hover": { color: primaryColor },
        }}
      >
        Optimize
      </Button>
      <Socials />
    </Box>
  );
};
