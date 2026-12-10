import { useMemo } from "react";
import {
  Box,
  Button,
  Link as MuiLink,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import DownloadIcon from "@mui/icons-material/Download";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import ShowChartIcon from "@mui/icons-material/ShowChart";
import { Link as RouterLink } from "react-router";
import { AffiliationNotice, Disclaimer } from "@/Components/LegalNote";
import { PageMeta, PageShell } from "@/Components/PageShell";
import {
  borderColor,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "@/consts/theme";
import {
  RATE_HISTORY_CITE_WORDING,
  RATE_HISTORY_EIR_DEFINITION,
  RATE_HISTORY_LICENSE,
  RATE_HISTORY_REFERENCE_PROFILE_LABEL,
  buildRateHistoryDataset,
} from "@/data/rateHistory";
import { dataSeo } from "@/seo/routes";
import {
  DATA_CSV_PATH,
  DATA_JSON_PATH,
  DATA_PATH,
  DATA_TITLE,
  absoluteUrl,
  formatRateDate,
} from "@/seo/site";
import { useSeo } from "@/seo/useSeo";

const headCellSx = {
  color: mutedColor,
  fontSize: "0.65rem",
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  borderBottom: `1px solid ${borderColor}`,
  backgroundColor: surfaceColor,
  py: 1,
  whiteSpace: "nowrap",
} as const;

const cellSx = {
  color: textColor,
  fontSize: "0.78rem",
  lineHeight: 1.5,
  borderBottom: `1px solid ${borderColor}`,
  py: 1.1,
  verticalAlign: "top",
} as const;

const numberSx = {
  fontVariantNumeric: "tabular-nums",
  whiteSpace: "nowrap",
} as const;

const methodCardSx = {
  p: { xs: 1.75, sm: 2.25 },
  borderRadius: 2.5,
  border: `1px solid ${borderColor}`,
  backgroundColor: surfaceColor,
  height: "100%",
} as const;

const sectionTitleSx = {
  color: textColor,
  fontWeight: 700,
  fontSize: { xs: "1.15rem", sm: "1.3rem" },
  mb: 0.75,
} as const;

const bodySx = {
  color: textColor,
  opacity: 0.8,
  fontSize: "0.86rem",
  lineHeight: 1.65,
} as const;

/** `2.5` -> `2.50%`; the first snapshot has no before value. */
const formatEir = (value: number | null): string =>
  value === null ? "—" : `${value.toFixed(2)}%`;

/**
 * Citable rate-history dataset at `/data`.
 *
 * The page is built for citation rather than a linear read: a fixed citation
 * block, build-time downloads, a short method note and one dense, attributed
 * table. Every number comes from `buildRateHistoryDataset()`, which walks the
 * same history classes and registry the calculator uses.
 */
export const DataPage = () => {
  const dataset = useMemo(() => buildRateHistoryDataset(), []);
  const seo = useMemo(() => dataSeo(dataset.dataDate), [dataset.dataDate]);
  useSeo(seo);

  const citationUrl = absoluteUrl(DATA_PATH);
  const dataDateLabel = formatRateDate(dataset.dataDate);

  return (
    <PageShell
      eyebrow="Rate history data"
      title="Singapore savings account rate history data"
      description={`Every dated rate change tracked by the SG HYSA Calculator, with the old and new EIR for a stated reference profile and a source link for each row. Download the same dataset as CSV or JSON.`}
      meta={
        <>
          <PageMeta>{dataset.snapshotCount} dated snapshots</PageMeta>
          <PageMeta>{dataset.accountCount} accounts</PageMeta>
          <PageMeta>
            Data date:{" "}
            <Box component="time" dateTime={dataset.dataDate}>
              {dataset.dataDate}
            </Box>
          </PageMeta>
        </>
      }
      actions={
        <>
          <Button
            component="a"
            href={DATA_CSV_PATH}
            download
            variant="contained"
            startIcon={<DownloadIcon />}
            sx={{
              backgroundColor: primaryColor,
              color: "#fff",
              textTransform: "none",
              fontWeight: 600,
              "&:hover": { backgroundColor: primaryColor, opacity: 0.9 },
            }}
          >
            Download CSV
          </Button>
          <Button
            component={RouterLink}
            to="/history"
            variant="outlined"
            startIcon={<ShowChartIcon />}
            sx={{
              color: textColor,
              borderColor: `${textColor}30`,
              textTransform: "none",
              fontWeight: 600,
              "&:hover": {
                borderColor: primaryColor,
                backgroundColor: `${primaryColor}10`,
              },
            }}
          >
            Rate history charts
          </Button>
        </>
      }
      breadcrumbs={[
        { label: "Calculator", to: "/" },
        { label: "Rate history", to: "/history" },
        { label: "Data" },
      ]}
    >
      <Box sx={{ display: "grid", gap: 3 }}>
        <Paper
          id="cite"
          component="section"
          aria-labelledby="cite-heading"
          sx={{
            p: { xs: 2, sm: 2.5 },
            borderRadius: 3,
            border: `1px solid ${primaryColor}45`,
            background: `linear-gradient(135deg, ${primaryColor}12, ${surfaceColor} 72%)`,
          }}
        >
          <Typography
            id="cite-heading"
            component="h2"
            sx={sectionTitleSx}
          >
            How to cite this
          </Typography>
          <Typography sx={{ ...bodySx, mb: 1.5 }}>
            Use this page URL and data date when citing the dataset. The source
            links in the table let a reader check each rate change.
          </Typography>
          <Box
            component="blockquote"
            sx={{
              m: 0,
              p: { xs: 1.25, sm: 1.5 },
              borderRadius: 2,
              border: `1px solid ${borderColor}`,
              backgroundColor: `${textColor}06`,
              fontFamily:
                'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
              fontSize: "0.75rem",
              lineHeight: 1.65,
              color: textColor,
              overflowWrap: "anywhere",
            }}
          >
            SG HYSA Calculator. “Singapore savings account rate history data.”
            {" "}
            {citationUrl}. Data date: {dataset.dataDate}.{" "}
            {RATE_HISTORY_CITE_WORDING}.
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
              gap: 1,
              mt: 1.5,
            }}
          >
            <Typography sx={{ ...bodySx, fontSize: "0.78rem" }}>
              Page URL:{" "}
              <MuiLink
                href={citationUrl}
                sx={{ color: primaryColor, overflowWrap: "anywhere" }}
              >
                {citationUrl}
              </MuiLink>
            </Typography>
            <Typography sx={{ ...bodySx, fontSize: "0.78rem" }}>
              Data date:{" "}
              <Box component="time" dateTime={dataset.dataDate}>
                {dataset.dataDate}
              </Box>{" "}
              ({dataDateLabel})
            </Typography>
          </Box>
          <Typography
            sx={{ ...bodySx, fontSize: "0.78rem", mt: 1.25 }}
          >
            Wording: “{RATE_HISTORY_CITE_WORDING}”.
          </Typography>
        </Paper>

        <Paper
          component="section"
          aria-labelledby="downloads-heading"
          sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3 }}
        >
          <Typography
            id="downloads-heading"
            component="h2"
            sx={sectionTitleSx}
          >
            Downloads
          </Typography>
          <Typography sx={{ ...bodySx, mb: 1.5 }}>
            Both files are generated at build time by{" "}
            <Box
              component="code"
              sx={{ color: textColor, fontSize: "0.82rem" }}
            >
              scripts/generate-rate-history.mjs
            </Box>
            , which reads the bank registry and writes the CSV and JSON from
            the same rows. They are static assets, not routes.
          </Typography>
          <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
            <Button
              component="a"
              href={DATA_CSV_PATH}
              download
              variant="outlined"
              startIcon={<DownloadIcon />}
              sx={{
                color: textColor,
                borderColor: `${textColor}30`,
                textTransform: "none",
                fontWeight: 600,
                "&:hover": {
                  borderColor: primaryColor,
                  backgroundColor: `${primaryColor}10`,
                },
              }}
            >
              Download CSV
            </Button>
            <Button
              component="a"
              href={DATA_JSON_PATH}
              download
              variant="outlined"
              startIcon={<DownloadIcon />}
              sx={{
                color: textColor,
                borderColor: `${textColor}30`,
                textTransform: "none",
                fontWeight: 600,
                "&:hover": {
                  borderColor: primaryColor,
                  backgroundColor: `${primaryColor}10`,
                },
              }}
            >
              Download JSON
            </Button>
          </Box>
          <Typography
            sx={{ ...bodySx, fontSize: "0.76rem", mt: 1.5 }}
          >
            {RATE_HISTORY_LICENSE} Read the{" "}
            <MuiLink
              component={RouterLink}
              to="/legal"
              sx={{ color: primaryColor, fontWeight: 500 }}
            >
              legal and data notice
            </MuiLink>
            .
          </Typography>
        </Paper>

        <Box component="section" aria-labelledby="method-heading">
          <Typography id="method-heading" component="h2" sx={sectionTitleSx}>
            Method
          </Typography>
          <Typography sx={{ ...bodySx, mb: 1.5, maxWidth: 900 }}>
            Every row is derived from the dated history class for that account
            through the bank registry. No bank table is reproduced verbatim:
            the “what changed” text is a compiled before/after summary, and the
            EIR is calculated by the same interest function the calculator
            uses.
          </Typography>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
              gap: 1.5,
            }}
          >
            <Paper component="article" sx={methodCardSx}>
              <Typography
                component="h3"
                sx={{ color: textColor, fontWeight: 700, fontSize: "0.95rem", mb: 0.75 }}
              >
                What EIR means here
              </Typography>
              <Typography sx={{ ...bodySx, fontSize: "0.8rem" }}>
                {RATE_HISTORY_EIR_DEFINITION}
              </Typography>
            </Paper>
            <Paper component="article" sx={methodCardSx}>
              <Typography
                component="h3"
                sx={{ color: textColor, fontWeight: 700, fontSize: "0.95rem", mb: 0.75 }}
              >
                Reference profile
              </Typography>
              <Typography sx={{ ...bodySx, fontSize: "0.8rem" }}>
                {RATE_HISTORY_REFERENCE_PROFILE_LABEL}
              </Typography>
            </Paper>
            <Paper component="article" sx={methodCardSx}>
              <Typography
                component="h3"
                sx={{ color: textColor, fontWeight: 700, fontSize: "0.95rem", mb: 0.75 }}
              >
                Dates and exclusions
              </Typography>
              <Typography sx={{ ...bodySx, fontSize: "0.8rem" }}>
                Future-dated snapshots are excluded. Only snapshots effective
                on or before {dataset.dataDate} are included, so a
                pre-announced change is not shown as a rate the account
                already pays. {dataset.excludedFutureSnapshots} registry
                snapshot
                {dataset.excludedFutureSnapshots === 1 ? "" : "s"} after that
                date {dataset.excludedFutureSnapshots === 1 ? "was" : "were"}{" "}
                skipped.
              </Typography>
            </Paper>
          </Box>
        </Box>

        <Box component="section" aria-labelledby="changes-heading">
          <Box
            sx={{
              display: "flex",
              alignItems: "flex-end",
              justifyContent: "space-between",
              gap: 1,
              flexWrap: "wrap",
              mb: 0.75,
            }}
          >
            <Typography id="changes-heading" component="h2" sx={sectionTitleSx}>
              Dated rate changes
            </Typography>
            <Typography sx={{ color: mutedColor, fontSize: "0.72rem" }}>
              Newest first · EIR for the reference profile above
            </Typography>
          </Box>
          <Typography sx={{ ...bodySx, mb: 1.5, maxWidth: 900 }}>
            Each row names the bank and account and links the source or account
            page it came from. “—” means the snapshot is the first
            tracked rate for that account, so there is no earlier EIR in this
            dataset.
          </Typography>
          <TableContainer
            component={Paper}
            sx={{
              maxHeight: { xs: "62vh", md: 680 },
              overflowX: "auto",
              backgroundColor: surfaceColor,
              border: `1px solid ${borderColor}`,
              borderRadius: 2.5,
            }}
          >
            <Table
              stickyHeader
              size="small"
              aria-label="Dated savings account rate changes"
            >
              <TableHead>
                <TableRow>
                  <TableCell sx={headCellSx}>Effective date</TableCell>
                  <TableCell sx={headCellSx}>Bank</TableCell>
                  <TableCell sx={headCellSx}>Account</TableCell>
                  <TableCell sx={headCellSx} align="right">
                    EIR (old → new)
                  </TableCell>
                  <TableCell sx={{ ...headCellSx, minWidth: 320 }}>
                    What changed
                  </TableCell>
                  <TableCell sx={headCellSx}>Source</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dataset.rows.map((row) => (
                  <TableRow
                    key={`${row.accountSlug}-${row.effectiveDate}`}
                    sx={{
                      "&:hover": {
                        backgroundColor: alpha(primaryColor, 0.1),
                      },
                    }}
                  >
                    <TableCell sx={{ ...cellSx, ...numberSx }}>
                      <Box component="time" dateTime={row.effectiveDate}>
                        {row.effectiveDate}
                      </Box>
                    </TableCell>
                    <TableCell sx={cellSx}>{row.bankName}</TableCell>
                    <TableCell sx={cellSx}>
                      <MuiLink
                        component={RouterLink}
                        to={row.accountPath}
                        sx={{
                          color: textColor,
                          fontWeight: 600,
                          textDecoration: "none",
                          "&:hover": { color: primaryColor },
                        }}
                      >
                        {row.accountName}
                      </MuiLink>
                    </TableCell>
                    <TableCell
                      sx={{ ...cellSx, ...numberSx }}
                      align="right"
                    >
                      {formatEir(row.eirBeforePercent)}
                      {" → "}
                      <Box
                        component="span"
                        sx={{ color: primaryColor, fontWeight: 600 }}
                      >
                        {formatEir(row.eirAfterPercent)}
                      </Box>
                    </TableCell>
                    <TableCell sx={{ ...cellSx, minWidth: 320 }}>
                      {row.changeSummary}
                    </TableCell>
                    <TableCell sx={{ ...cellSx, ...numberSx }}>
                      <MuiLink
                        href={row.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Source for ${row.accountName} effective ${row.effectiveDate}`}
                        sx={{
                          color: primaryColor,
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 0.35,
                          textDecoration: "none",
                          fontSize: "0.74rem",
                          fontWeight: 600,
                          "&:hover": { textDecoration: "underline" },
                        }}
                      >
                        {row.sourceType === "listed-source"
                          ? "Source"
                          : "Bank page"}
                        <OpenInNewIcon sx={{ fontSize: "0.85rem" }} />
                      </MuiLink>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography sx={{ ...bodySx, fontSize: "0.72rem", mt: 1 }}>
            {DATA_TITLE}. Compiled by the SG HYSA Calculator from the sources
            linked in each row. Bank and product names identify the accounts
            only.
          </Typography>
        </Box>

        <Box sx={{ display: "grid", gap: 1.25 }}>
          <Disclaimer variant="block" />
          <AffiliationNotice variant="block" />
          <Typography sx={{ ...bodySx, fontSize: "0.75rem" }}>
            Read the full{" "}
            <MuiLink
              component={RouterLink}
              to="/legal"
              sx={{ color: primaryColor, fontWeight: 500 }}
            >
              legal and data notice
            </MuiLink>{" "}
            for how rates are checked, what analytics records and how to report
            an error.
          </Typography>
        </Box>
      </Box>
    </PageShell>
  );
};

export default DataPage;
