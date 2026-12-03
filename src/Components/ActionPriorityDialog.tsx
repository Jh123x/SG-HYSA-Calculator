import { useEffect, useState } from "react";
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from "@mui/material";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import RestartAltIcon from "@mui/icons-material/RestartAlt";
import { bankRegistry } from "@/banks";
import {
  DEFAULT_ACTION_PRIORITIES,
  cloneActionPriorities,
} from "@/logic/optimizePriorities";
import { fieldLabel } from "@/logic/optimizeFormat";
import { BankLogo } from "./BankLogo";

const BANK_SLUGS = bankRegistry.accountSlugs;
import {
  borderColor,
  mutedColor,
  primaryColor,
  textColor,
} from "@/consts/theme";
import type { ActionPriorities, ActionPriorityList } from "@/types/optimize";

interface ActionPriorityDialogProps {
  open: boolean;
  priorities: ActionPriorities;
  onClose: () => void;
  onSave: (priorities: ActionPriorities) => void;
}

/**
 * Per-account action priority editor.
 *
 * Users reorder the fields that can produce an action for each bank/account.
 * The page persists the edited configuration; the dialog itself only owns the
 * draft so Cancel discards changes.
 */
export const ActionPriorityDialog = ({
  open,
  priorities,
  onClose,
  onSave,
}: ActionPriorityDialogProps) => {
  const [selected, setSelected] = useState<string>(BANK_SLUGS[0]);
  const [draft, setDraft] = useState<ActionPriorities>(() =>
    cloneActionPriorities(priorities),
  );

  useEffect(() => {
    if (!open) return;
    setDraft(cloneActionPriorities(priorities));
    setSelected(BANK_SLUGS[0]);
  }, [open, priorities]);

  const list: ActionPriorityList = draft[selected] ?? [];

  const move = (index: number, delta: number) => {
    setDraft((current) => {
      const currentList = [...(current[selected] ?? [])];
      const target = index + delta;
      if (target < 0 || target >= currentList.length) return current;
      [currentList[index], currentList[target]] = [
        currentList[target],
        currentList[index],
      ];
      return { ...current, [selected]: currentList };
    });
  };

  const resetAccount = () => {
    setDraft((current) => ({
      ...current,
      [selected]: [...(DEFAULT_ACTION_PRIORITIES[selected] ?? [])],
    }));
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      data-walkthrough="optimize-priorities-dialog"
    >
      <DialogTitle sx={{ pb: 0.5 }}>Action priorities</DialogTitle>
      <DialogContent>
        <Typography sx={{ color: mutedColor, fontSize: "0.82rem", mb: 1.5 }}>
          Actions are suggested from top to bottom. Reorder each account to
          choose which requirements the optimizer should try first.
        </Typography>

        <TextField
          select
          fullWidth
          size="small"
          label="Account"
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
        >
          {BANK_SLUGS.map((slug) => (
            <MenuItem key={slug} value={slug}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <BankLogo bankSlug={slug} size={20} />
                {bankRegistry.getAccount(slug)?.name ?? slug}
              </Box>
            </MenuItem>
          ))}
        </TextField>

        <Box
          sx={{
            mt: 2,
            border: `1px solid ${borderColor}`,
            borderRadius: 2,
            bgcolor: "rgba(255,255,255,0.015)",
          }}
        >
          {list.length === 0 ? (
            <Typography sx={{ p: 2, color: mutedColor, fontSize: "0.8rem" }}>
              This account has no configurable actions.
            </Typography>
          ) : (
            list.map((field, index) => {
              const label = fieldLabel(field);
              return (
                <Box
                  key={field}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    px: 1.5,
                    py: 0.75,
                    borderBottom:
                      index < list.length - 1
                        ? `1px solid ${borderColor}`
                        : "none",
                  }}
                >
                  <Typography
                    sx={{
                      width: 22,
                      color: mutedColor,
                      fontSize: "0.7rem",
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {index + 1}
                  </Typography>
                  <Typography
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      color: textColor,
                      fontSize: "0.82rem",
                    }}
                  >
                    {label}
                  </Typography>
                  <IconButton
                    size="small"
                    aria-label={`Move ${label} up`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    <ArrowUpwardIcon sx={{ fontSize: "0.95rem" }} />
                  </IconButton>
                  <IconButton
                    size="small"
                    aria-label={`Move ${label} down`}
                    disabled={index === list.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    <ArrowDownwardIcon sx={{ fontSize: "0.95rem" }} />
                  </IconButton>
                </Box>
              );
            })
          )}
        </Box>

        <Typography sx={{ mt: 1, color: mutedColor, fontSize: "0.7rem" }}>
          Fields this account doesn't use are not shown. Lower items are still
          considered; they are simply tried later.
        </Typography>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
        <Button
          onClick={resetAccount}
          startIcon={<RestartAltIcon />}
          title="Reset the priority order for this account"
          sx={{ mr: "auto", color: mutedColor }}
        >
          Reset this priority
        </Button>
        <Button onClick={onClose} sx={{ color: mutedColor }}>
          Cancel
        </Button>
        <Button
          data-walkthrough="optimize-priorities-save"
          variant="contained"
          onClick={() => onSave(draft)}
          sx={{ bgcolor: primaryColor, "&:hover": { bgcolor: primaryColor } }}
        >
          Save priorities
        </Button>
      </DialogActions>
    </Dialog>
  );
};
