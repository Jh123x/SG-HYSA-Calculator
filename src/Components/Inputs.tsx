import {
  Button,
  TextField,
  Box,
  Checkbox,
  FormControlLabel,
  Tooltip,
  Chip,
} from "@mui/material";
import { lazy, Suspense, useState, useEffect, useRef, useCallback } from "react";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import { type Profile, NewProfile } from "@/types/profile";
import { primaryColor, textColor, mutedColor, dangerColor, borderColor } from "@/consts/theme";
import type { Field } from "@/types/input";
import { booleanInputs, numericalInputs } from "@/consts/InputValues";
import { ShareButton } from "./ShareButton";
import type { ShareSummary } from "@/logic/shareSummary";
import { NotificationStack } from "./NotificationStack";
import type { AlertColor } from "@mui/material";

// Dialogs and toasts are only needed after a user action (or an incoming
// shared profile). Keeping them out of the entry chunk removes their MUI
// Dialog/Snackbar code and styles from the first render.
const SharedProfileDialog = lazy(() =>
  import("./SharedProfileDialog").then((mod) => ({
    default: mod.SharedProfileDialog,
  })),
);
const WebAlert = lazy(() =>
  import("./Alert").then((mod) => ({ default: mod.WebAlert })),
);

interface Notification {
  id: number;
  message: string;
  severity: AlertColor;
}

interface FormInput {
  currProfile: Profile;
  setCurrProfile: (_: Profile) => void;
  pendingUrlProfile: Profile | null;
  onAcceptShared: () => void;
  onRejectShared: () => void;
  /** Computed result to state in the share copy, when the rate page knows one. */
  shareSummary?: ShareSummary;
  /** Content to render on the left side of the Clear/Share action bar */
  leftChildren?: React.ReactNode;
}

// The core numeric inputs to show in the compact row. Age is included
// because three accounts are age-gated and a blank age otherwise reads as 0%.
const COMPACT_INPUTS = ["Savings", "Age", "Salary", "Spending"];

export const FormInputs = ({
  currProfile,
  setCurrProfile,
  pendingUrlProfile,
  onAcceptShared,
  onRejectShared,
  shareSummary,
  leftChildren,
}: FormInput) => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [expanded, setExpanded] = useState(false);
  const nextId = useRef(0);

  const addNotification = useCallback(
    (message: string, severity: AlertColor, duration = 3000) => {
      const id = nextId.current++;
      setNotifications((prev) => [...prev, { id, message, severity }]);
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, duration);
    },
    [],
  );

  const dismissNotification = useCallback((id: number) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const onClear = () => {
    setCurrProfile(NewProfile({}));
    addNotification("Cleared", "info");
    setExpanded(false);
  };

  // Filter inputs for compact row vs expanded
  const compactNumericalFields = numericalInputs.filter((f) =>
    COMPACT_INPUTS.includes(f.label),
  );
  const expandedNumericalFields = numericalInputs.filter(
    (f) => !COMPACT_INPUTS.includes(f.label),
  );

  return (
    <>
      {pendingUrlProfile !== null && (
        <Suspense fallback={null}>
          <SharedProfileDialog
            open
            currProfile={currProfile}
            pendingProfile={pendingUrlProfile}
            onAccept={onAcceptShared}
            onReject={onRejectShared}
          />
        </Suspense>
      )}

      {/* Compact inline row: 3 core inputs + More button */}
      <Box
        data-walkthrough="profile-inputs"
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          flexWrap: "wrap",
          width: "100%",
        }}
      >
        {compactNumericalFields.map(
          ({
            label,
            getStateFromProfile,
            fn,
            tooltip,
            placeholder,
            alwaysShowPlaceholder,
            compactWidth,
          }) => {
            const value = getStateFromProfile(currProfile);
            return (
              <InputNumberField
                key={`compact_${label.replace(" ", "_")}`}
                label={label}
                tooltip={tooltip}
                placeholder={placeholder}
                alwaysShowPlaceholder={alwaysShowPlaceholder}
                compactWidth={compactWidth}
                compact
                onChange={(v) => setCurrProfile(fn(currProfile, Number(v)))}
                value={value}
              />
            );
          },
        )}
        <Button
          data-walkthrough="profile-more"
          onClick={() => setExpanded(!expanded)}
          variant="text"
          size="small"
          endIcon={expanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          sx={{
            color: mutedColor,
            textTransform: "none",
            fontWeight: 500,
            fontSize: "0.8rem",
            whiteSpace: "nowrap",
            minWidth: 0,
            px: 1,
            "&:hover": { color: primaryColor },
          }}
        >
          {expanded ? "Less" : "More"}
        </Button>
      </Box>

      {/* Expanded section: additional numeric + boolean toggles */}
      {expanded && (
        <Box
          data-walkthrough="profile-more-fields"
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
            width: "100%",
            mt: 1.5,
          }}
        >
          {/* Additional numeric fields */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1.5,
              alignItems: "center",
            }}
          >
            {expandedNumericalFields.map(
              ({
                label,
                getStateFromProfile,
                fn,
                tooltip,
                placeholder,
                alwaysShowPlaceholder,
              }) => {
                const value = getStateFromProfile(currProfile);
                return (
                  <InputNumberField
                    key={`expanded_${label.replace(" ", "_")}`}
                    label={label}
                    tooltip={tooltip}
                    placeholder={placeholder}
                    alwaysShowPlaceholder={alwaysShowPlaceholder}
                    onChange={(v) => setCurrProfile(fn(currProfile, Number(v)))}
                    value={value}
                  />
                );
              },
            )}
          </Box>

          {/* Boolean toggles */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1.5,
              alignItems: "center",
            }}
          >
            {booleanInputs.map(
              ({ label, getStateFromProfile, fn, tooltip }) => {
                const value = getStateFromProfile(currProfile);
                return (
                  <InputBooleanField
                    key={label.replace(" ", "_")}
                    label={label}
                    tooltip={tooltip}
                    onChange={(v) => setCurrProfile(fn(currProfile, !v))}
                    value={value}
                  />
                );
              },
            )}
          </Box>
        </Box>
      )}

      {/* Action bar: Clear + Share + leftChildren */}
      <Box
        sx={{
          mt: 2,
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "stretch", sm: "center" },
          gap: 1.5,
        }}
      >
        {/* Left: tab toggle (passed from TabbedContent) + privacy chip */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
          {leftChildren}
          <Chip
            icon={<LockOutlinedIcon />}
            label="All data stays on your device"
            size="small"
            variant="outlined"
            sx={{
              color: textColor,
              borderColor: borderColor,
              opacity: 0.8,
              fontSize: "0.75rem",
            }}
          />
        </Box>
        <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
          <Button
            key="clear-btn"
            sx={{
              backgroundColor: dangerColor,
              color: textColor,
              padding: "6px 16px",
              borderRadius: "8px",
              fontSize: "0.8rem",
              "&:hover": {
                backgroundColor: "#d32f2f",
              },
            }}
            type="button"
            onClick={onClear}
          >
            Clear
          </Button>
          <ShareButton
            profile={currProfile}
            summary={shareSummary}
            surface="calculator"
            onCopied={() =>
              addNotification("Profile URL copied to clipboard!", "success")
            }
          />
        </Box>
      </Box>

      {notifications.length > 0 && (
        <Suspense fallback={null}>
          <NotificationStack>
            {notifications.map((n) => (
              <WebAlert
                key={n.id}
                hideModel={false}
                severity={n.severity}
                onClose={() => dismissNotification(n.id)}
              >
                {n.message}
              </WebAlert>
            ))}
          </NotificationStack>
        </Suspense>
      )}
    </>
  );
};

const InputBooleanField = ({
  tooltip,
  value,
  label,
  onChange,
}: Field<boolean>) => {
  return (
    <Tooltip
      title={tooltip}
      placement="top"
      enterTouchDelay={0}
      leaveTouchDelay={3000}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
        }}
      >
        <FormControlLabel
          control={
            <Checkbox
              checked={value === "" ? false : value}
              onChange={() => onChange(value)}
              size="small"
              sx={{
                color: mutedColor,
                "&.Mui-checked": { color: primaryColor },
                "& .MuiSvgIcon-root": {
                  fontSize: "1.1rem",
                },
              }}
            />
          }
          label={label}
          sx={{
            margin: 0,
            "& .MuiFormControlLabel-label": {
              color: textColor,
              fontSize: "0.8rem",
              fontWeight: 500,
            },
          }}
        />
      </Box>
    </Tooltip>
  );
};

const InputNumberField = ({
  label,
  onChange,
  value,
  tooltip,
  placeholder,
  alwaysShowPlaceholder,
  compactWidth,
  compact,
}: Field<number>) => {
  const [inputValue, setInputValue] = useState<string>(
    value === 0 ? "" : value.toString(),
  );

  useEffect(() => {
    if (value === 0) {
      setInputValue("");
      return;
    }
    setInputValue(value.toString());
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);

    if (newValue === "" || newValue === "0") {
      onChange(0);
      return;
    }

    const numValue = Number(newValue);
    if (isNaN(numValue)) return;
    if (numValue <= 0) return;
    onChange(numValue);
  };

  return (
    <TextField
      data-walkthrough={`input-${label.toLowerCase().replace(/\s+/g, "-")}`}
      label={label}
      type="number"
      variant="outlined"
      size="small"
      helperText={tooltip}
      slotProps={{
        formHelperText: {
          sx: { fontSize: "0.7rem", mx: 0, mt: 0.25, color: mutedColor },
        },
        // Fields with a persistent placeholder keep their label lifted so
        // the placeholder is visible even before the field is focused.
        inputLabel: { shrink: alwaysShowPlaceholder ? true : undefined },
      }}
      sx={{
        "& input::-webkit-outer-spin-button, & input::-webkit-inner-spin-button":
          { display: "none" },
        "& input[type=number]": { MozAppearance: "textfield" },
        width: {
          xs: "100%",
          sm: compact ? (compactWidth ?? 200) : 260,
        },
        "& .MuiInputBase-root": {
          fontSize: "1rem",
        },
        "& .MuiInputLabel-root": {
          fontSize: "0.95rem",
        },
      }}
      onChange={handleChange}
      placeholder={placeholder}
      value={inputValue}
    />
  );
};

