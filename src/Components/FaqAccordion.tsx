import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import type { FaqEntry } from "../data/faq";
import {
  borderColor,
  mutedColor,
  surfaceColor,
  textColor,
} from "../consts/theme";

/** Collapsible FAQ list used for page-specific questions. */
export const FaqAccordion = ({
  entries,
}: {
  entries: Pick<FaqEntry, "question" | "answer">[];
}) => (
  <Box sx={{ mt: 1, borderTop: `1px solid ${borderColor}` }}>
    {entries.map((entry) => (
      <Accordion
        key={entry.question}
        disableGutters
        elevation={0}
        sx={{
          bgcolor: surfaceColor,
          borderBottom: `1px solid ${borderColor}`,
          "&:before": { display: "none" },
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMoreIcon sx={{ color: mutedColor }} />}
          sx={{
            px: 0,
            minHeight: 44,
            "& .MuiAccordionSummary-content": { my: 1 },
          }}
        >
          <Typography
            sx={{ color: textColor, fontSize: "0.82rem", fontWeight: 600 }}
          >
            {entry.question}
          </Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ px: 0, pt: 0, pb: 1.5 }}>
          <Typography
            sx={{ color: mutedColor, fontSize: "0.8rem", lineHeight: 1.7 }}
          >
            {entry.answer}
          </Typography>
        </AccordionDetails>
      </Accordion>
    ))}
  </Box>
);
