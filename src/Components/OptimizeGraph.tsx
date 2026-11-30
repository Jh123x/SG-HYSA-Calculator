import { useEffect, useMemo, useRef } from "react";
import {
  ReactFlow,
  EdgeLabelRenderer,
  BaseEdge,
  getStraightPath,
  Handle,
  MarkerType,
  Position,
  type Edge,
  type EdgeProps,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { Box, Button, Paper, Typography } from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import {
  accentGreen,
  bgColor,
  borderColor,
  dangerColor,
  lineColors,
  mutedColor,
  primaryColor,
  surfaceColor,
  textColor,
} from "../consts/theme";
import { FIELDS } from "../consts/fields";
import { banks } from "../data/banks";
import { isSingleUnitPurchase } from "../logic/optimize";
import type { Profile } from "../types/profile";
import type {
  CandidateNode,
  ChangedField,
  OptimizeGraph,
  OptimizeNode,
} from "../types/optimize";

const NODE_WIDTH = 264;
const X_GAP = NODE_WIDTH + 200;
// Rows are spaced by more than the tallest candidate card so handles and
// edge labels never collide with the neighbouring row.
const GRAPH_HEIGHT = 880;
// Product decision: better states above, current in the middle, and the
// immediate parent below when drilled in. React Flow's y axis grows downward.
const Y_NEXT = 0;
const Y_CURRENT = 360;
const Y_PREVIOUS = 720;

// ── Formatting shared with the mobile list ─────────────────────────

const MONTHLY_FIELDS = new Set<keyof Profile>([
  "Spending",
  "Salary",
  "MonthlyAccIncrease",
  "LoanInstallment",
  "PayNowReceived",
  "FXSpend",
]);

const COUNT_FIELDS = new Set<keyof Profile>(["GiroTransactions"]);

export function formatMoney(value: number): string {
  return Math.round(value).toLocaleString("en-SG");
}

export function fieldLabel(field: keyof Profile): string {
  return FIELDS.find((f) => f.key === field)?.label ?? String(field);
}

/** Display names of the requirement source banks, falling back to slugs. */
export function sourceNames(sources: string[]): string[] {
  return sources.map((slug) => banks[slug]?.name ?? slug);
}

/** Compact source note for graph nodes/edges (full list is available as a tooltip). */
export function sourceLabel(sources: string[]): string {
  const names = sourceNames(sources);
  if (names.length === 0) return "";
  return names.length <= 2
    ? names.join(" / ")
    : `${names[0]} +${names.length - 1}`;
}

/** Human-readable one-line description of a single field change. */
export function formatChange(change: ChangedField): string {
  if (isSingleUnitPurchase(change)) {
    if (change.field === "Insurance") return "Buy insurance";
    if (change.field === "Investment") return "Buy investment";
    return "Take a loan";
  }
  const label = fieldLabel(change.field);
  if (typeof change.to === "boolean") {
    return `${label} = ${change.to ? "true" : "false"}`;
  }
  const from = Number(change.from);
  const to = Number(change.to);
  const delta = to - from;
  const sign = delta >= 0 ? "+" : "−";
  if (COUNT_FIELDS.has(change.field)) {
    return `${label} ${sign}${Math.abs(delta)}`;
  }
  const amount = `${sign}$${formatMoney(Math.abs(delta))}${MONTHLY_FIELDS.has(change.field) ? "/mo" : ""}`;
  return `${label} ${amount}`;
}

export function formatDelta(value: number, suffix: string): string {
  const sign = value >= 0 ? "+" : "−";
  return `${sign}${Math.abs(value).toFixed(2)}${suffix}`;
}

export function formatYearly(value: number): string {
  const sign = value >= 0 ? "+" : "−";
  return `${sign}$${formatMoney(Math.abs(value))}/yr`;
}

const ANNUAL_FIELDS = new Set<keyof Profile>(["Investment", "Insurance"]);
const TOTAL_FIELDS = new Set<keyof Profile>(["Savings", "OneTimeLoan"]);

/** Human-readable value for a profile field in the current-conditions panel. */
export function formatFieldValue(
  field: keyof Profile,
  value: number | boolean,
): string {
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (COUNT_FIELDS.has(field) || field === "Age") return String(value);

  const amount = `$${formatMoney(value)}`;
  if (MONTHLY_FIELDS.has(field)) return `${amount}/mo`;
  if (ANNUAL_FIELDS.has(field)) return `${amount}/yr`;
  if (TOTAL_FIELDS.has(field)) return amount;
  return amount;
}

// ── Node views ──────────────────────────────────────────────────────

const nodePaperSx = {
  width: NODE_WIDTH,
  px: 1.5,
  py: 1.25,
  borderRadius: 2,
  bgcolor: surfaceColor,
  border: `1px solid ${borderColor}`,
  color: textColor,
} as const;

const hiddenHandleSx = {
  opacity: 0,
  width: 6,
  height: 6,
  border: "none",
  background: "transparent",
  pointerEvents: "none" as const,
} as const;

const bankTitleSx = {
  fontSize: "0.8rem",
  fontWeight: 700,
  color: textColor,
  lineHeight: 1.25,
} as const;

const captionSx = {
  fontSize: "0.62rem",
  textTransform: "uppercase" as const,
  letterSpacing: "0.06em",
  color: mutedColor,
  fontWeight: 600,
} as const;

const rateSx = {
  fontSize: "1rem",
  fontWeight: 700,
  color: accentGreen,
} as const;

interface CurrentData {
  node: OptimizeNode;
  caption: string;
  outgoingCount: number;
}

interface CandidateData {
  candidate: CandidateNode;
  color: string;
  onDrillDown: (profile: Profile) => void;
  onUseProfile: (profile: Profile) => void;
}

interface PreviousData {
  node: OptimizeNode;
  onBack: () => void;
}

const CurrentNodeView = ({ data }: NodeProps) => {
  const { node, caption, outgoingCount } = data as unknown as CurrentData;
  return (
    <Paper elevation={0} sx={{ ...nodePaperSx, borderColor: primaryColor }}>
      <Handle
        type="target"
        position={Position.Bottom}
        isConnectable={false}
        style={hiddenHandleSx}
      />
      <Typography sx={captionSx}>{caption}</Typography>
      <Typography sx={bankTitleSx}>{node.bankName}</Typography>
      <Typography sx={rateSx}>{node.eir.toFixed(2)}% p.a.</Typography>
      <Typography sx={{ fontSize: "0.7rem", color: mutedColor }}>
        ${formatMoney(node.yearly)}/yr
      </Typography>
      {Array.from({ length: outgoingCount }).map((_, index) => (
        <Handle
          key={`out-${index}`}
          id={`out-${index}`}
          type="source"
          position={Position.Top}
          isConnectable={false}
          style={{
            ...hiddenHandleSx,
            left: `${((index + 1) / (outgoingCount + 1)) * 100}%`,
          }}
        />
      ))}
    </Paper>
  );
};

const CandidateNodeView = ({ data }: NodeProps) => {
  const { candidate, color, onDrillDown, onUseProfile } =
    data as unknown as CandidateData;
  const negative = candidate.cost.net < 0;
  const otherSources = candidate.sources.filter(
    (slug) => slug !== candidate.bankSlug,
  );

  return (
    <Paper
      elevation={0}
      onClick={() => onDrillDown(candidate.profile)}
      sx={{
        ...nodePaperSx,
        px: 1.25,
        py: 1,
        borderColor: `${color}88`,
        cursor: "pointer",
        "&:hover": { borderColor: color },
      }}
    >
      <Handle
        type="target"
        position={Position.Bottom}
        isConnectable={false}
        style={hiddenHandleSx}
      />
      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
        <Box
          sx={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            bgcolor: color,
            flexShrink: 0,
          }}
        />
        <Typography sx={captionSx}>Best at this profile</Typography>
      </Box>
      <Typography sx={bankTitleSx}>{candidate.bankName}</Typography>
      <Typography sx={rateSx}>{candidate.eir.toFixed(2)}% p.a.</Typography>
      <Typography
        sx={{ fontSize: "0.66rem", color: mutedColor, lineHeight: 1.3 }}
      >
        ${formatMoney(candidate.yearly)}/yr · {formatYearly(candidate.deltaYearly)} ·{" "}
        {formatDelta(candidate.deltaEir, "%")} EIR
      </Typography>

      <Box component="ul" sx={{ listStyle: "none", m: 0, mt: 0.5, p: 0 }}>
        {candidate.changedFields.map((change, index) => (
          <li key={`${String(change.field)}-${index}`}>
            <Typography
              sx={{ fontSize: "0.66rem", color: textColor, lineHeight: 1.3 }}
            >
              {formatChange(change)}
            </Typography>
          </li>
        ))}
      </Box>

      <Typography
        sx={{
          mt: 0.5,
          fontSize: "0.6rem",
          lineHeight: 1.3,
          color: negative ? dangerColor : mutedColor,
        }}
      >
        {candidate.changedFields.some(
          (change) => formatChange(change) === candidate.cost.label,
        )
          ? ""
          : `${candidate.cost.label} · `}
        Net {formatYearly(candidate.cost.net)}
        {negative ? " — costs more than it earns" : ""}
      </Typography>

      <Box
        sx={{
          mt: 0.75,
          display: "flex",
          gap: 0.5,
          flexWrap: "wrap",
        }}
      >
        <Button
          size="small"
          variant="contained"
          onClick={(event) => {
            event.stopPropagation();
            onDrillDown(candidate.profile);
          }}
          sx={{
            bgcolor: primaryColor,
            color: "#fff",
            fontSize: "0.6rem",
            fontWeight: 600,
            py: 0.15,
            "&:hover": { bgcolor: primaryColor, opacity: 0.9 },
          }}
        >
          Explore
        </Button>
        <Button
          size="small"
          variant="outlined"
          onClick={(event) => {
            event.stopPropagation();
            onUseProfile(candidate.profile);
          }}
          sx={{
            color: primaryColor,
            borderColor: `${primaryColor}66`,
            fontSize: "0.6rem",
            py: 0.15,
            "&:hover": { borderColor: primaryColor },
          }}
        >
          Use this profile
        </Button>
      </Box>
      {otherSources.length > 0 && (
        <Typography
          title={sourceNames(otherSources).join(" / ")}
          noWrap
          sx={{
            mt: 0.5,
            fontSize: "0.55rem",
            color: mutedColor,
            opacity: 0.8,
            maxWidth: "100%",
          }}
        >
          Also via {sourceLabel(otherSources)}
        </Typography>
      )}

    </Paper>
  );
};

const PreviousNodeView = ({ data }: NodeProps) => {
  const { node, onBack } = data as unknown as PreviousData;
  return (
    <Paper
      elevation={0}
      onClick={onBack}
      sx={{
        ...nodePaperSx,
        opacity: 0.55,
        cursor: "pointer",
        "&:hover": { opacity: 0.8 },
      }}
    >
      <Handle
        type="source"
        position={Position.Top}
        isConnectable={false}
        style={hiddenHandleSx}
      />
      <Typography sx={captionSx}>Previous</Typography>
      <Typography sx={bankTitleSx}>{node.bankName}</Typography>
      <Typography sx={{ ...rateSx, fontSize: "0.9rem" }}>
        {node.eir.toFixed(2)}% p.a.
      </Typography>
      <Typography
        sx={{
          fontSize: "0.68rem",
          color: primaryColor,
          display: "flex",
          alignItems: "center",
          gap: 0.5,
          mt: 0.5,
        }}
      >
        <ArrowBackIcon sx={{ fontSize: "0.8rem" }} /> Back
      </Typography>
    </Paper>
  );
};

// ── Edge view ───────────────────────────────────────────────────────

interface EdgeData {
  candidate: CandidateNode;
  color: string;
}

const OptimizeEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  markerEnd,
  data,
}: EdgeProps) => {
  // Straight, colour-coded edges fan out from one source handle per candidate;
  // smoothstep edges would share a horizontal segment at the same y and
  // visually merge into one line.
  const [path] = getStraightPath({ sourceX, sourceY, targetX, targetY });
  const { candidate, color } = data as unknown as EdgeData;
  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={markerEnd}
        style={{ stroke: color, strokeWidth: 1.5 }}
      />
      <EdgeLabelRenderer>
        <Box
          sx={{
            position: "absolute",
            transform: `translate(-50%, 0) translate(${targetX}px, ${targetY + 8}px)`,
            pointerEvents: "none",
            bgcolor: surfaceColor,
            border: `1px solid ${color}66`,
            borderRadius: 1.5,
            px: 0.75,
            py: 0.5,
            maxWidth: 220,
            textAlign: "center",
            zIndex: 10,
          }}
        >
          {candidate.changedFields.map((change, index) => (
            <Typography
              key={`${String(change.field)}-${index}`}
              sx={{ fontSize: "0.58rem", color: textColor, lineHeight: 1.25 }}
            >
              {formatChange(change)}
            </Typography>
          ))}
          <Typography
            sx={{
              fontSize: "0.6rem",
              fontWeight: 700,
              color: accentGreen,
              lineHeight: 1.25,
            }}
          >
            {formatDelta(candidate.deltaEir, "%")} EIR ·{" "}
            {formatYearly(candidate.deltaYearly)}
          </Typography>
          {candidate.changedFields.some(
            (change) => formatChange(change) === candidate.cost.label,
          ) ? null : (
            <Typography
              sx={{
                fontSize: "0.55rem",
                color: candidate.cost.net < 0 ? dangerColor : mutedColor,
                lineHeight: 1.25,
              }}
            >
              {candidate.cost.label}
            </Typography>
          )}
        </Box>
      </EdgeLabelRenderer>
    </>
  );
};

const nodeTypes = {
  current: CurrentNodeView,
  candidate: CandidateNodeView,
  previous: PreviousNodeView,
};

const edgeTypes = {
  optimize: OptimizeEdge,
};

export interface OptimizeGraphViewProps {
  graph: OptimizeGraph;
  onDrillDown: (profile: Profile) => void;
  onUseProfile: (profile: Profile) => void;
  onBack: () => void;
}

/**
 * Desktop layered graph:
 *   previous (y=0, only when drilled in)
 *   current  (y=260)
 *   next     (y=520, one node per surviving candidate)
 *
 * Positions are computed here — the layout is fixed rows, so no layout engine.
 */
export const OptimizeGraphView = ({
  graph,
  onDrillDown,
  onUseProfile,
  onBack,
}: OptimizeGraphViewProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const { nodes, edges, width } = useMemo(() => {
    const candidates = graph.candidates;
    const currentX =
      candidates.length > 0 ? ((candidates.length - 1) / 2) * X_GAP : 0;

    const nextNodes: Node[] = candidates.map((candidate, index) => {
      const color = lineColors[index % lineColors.length];
      return {
        id: candidate.id,
        type: "candidate",
        position: { x: index * X_GAP, y: Y_NEXT },
        data: {
          candidate,
          color,
          onDrillDown,
          onUseProfile,
        } as unknown as Record<string, unknown>,
        style: { width: NODE_WIDTH },
        targetPosition: Position.Bottom,
        draggable: false,
        connectable: false,
        zIndex: 1,
      };
    });

    const previousNodes: Node[] = graph.previous
      ? [
          {
            id: "previous",
            type: "previous",
            position: { x: currentX, y: Y_PREVIOUS },
            data: { node: graph.previous, onBack } as unknown as Record<
              string,
              unknown
            >,
            style: { width: NODE_WIDTH },
            sourcePosition: Position.Top,
            draggable: false,
            connectable: false,
            zIndex: 5,
          },
        ]
      : [];

    const current: Node = {
      id: "current",
      type: "current",
      position: { x: currentX, y: Y_CURRENT },
      data: {
        node: graph.current,
        caption: graph.previous ? "Current" : "Your current best",
        outgoingCount: candidates.length,
      } as unknown as Record<string, unknown>,
      style: { width: NODE_WIDTH },
      sourcePosition: Position.Top,
      targetPosition: Position.Bottom,
      draggable: false,
      connectable: false,
      zIndex: 10,
    };

    const edges: Edge[] = candidates.map((candidate, index) => {
      const color = lineColors[index % lineColors.length];
      return {
        id: `current->${candidate.id}`,
        source: "current",
        target: candidate.id,
        sourceHandle: `out-${index}`,
        type: "optimize",
        data: { candidate, color } as unknown as Record<string, unknown>,
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color,
          width: 18,
          height: 18,
        },
      };
    });

    if (graph.previous) {
      edges.push({
        id: "previous->current",
        source: "previous",
        target: "current",
        type: "smoothstep",
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: `${primaryColor}88`,
          width: 16,
          height: 16,
        },
        style: { stroke: `${primaryColor}55`, strokeWidth: 1.5 },
      });
    }

    const totalWidth = Math.max(candidates.length, 1) * X_GAP + 80;

    return {
      nodes: [...previousNodes, current, ...nextNodes],
      edges,
      width: totalWidth,
    };
  }, [graph, onDrillDown, onUseProfile, onBack]);

  // Keep the current node (the row midpoint) in view on mount / drill-down.
  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    element.scrollLeft = Math.max(
      0,
      (element.scrollWidth - element.clientWidth) / 2,
    );
  }, [graph, width]);

  return (
    <Box
      ref={scrollRef}
      data-testid="optimize-graph"
      sx={{ width: "100%", overflowX: "auto", overflowY: "hidden" }}
    >
      <Box
        sx={{
          width,
          minWidth: "100%",
          height: GRAPH_HEIGHT,
          bgcolor: bgColor,
        }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          nodesDraggable={false}
          nodesConnectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          elementsSelectable
          fitView
          fitViewOptions={{ padding: 0.15, maxZoom: 1 }}
          minZoom={0.35}
          style={{ backgroundColor: bgColor }}
        />
      </Box>
    </Box>
  );
};
