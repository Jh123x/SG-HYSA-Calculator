import type { Profile } from "./profile";

/** A single field change that produced a candidate profile. */
export interface ChangedField {
  field: keyof Profile;
  from: number | boolean;
  to: number | boolean;
}

/**
 * How expensive / committal an action is.
 *
 * - `spend`      — real annual spending increase
 * - `premium`    — annual insurance premium increase
 * - `capital`    — committed capital (investment / one-time loan), not spent
 * - `transfer`   — moving money in (savings / monthly account increase)
 * - `eligibility`— boolean toggle whose fees/eligibility are not modelled
 * - `mixed`      — a compound action touching more than one cost category
 * - `none`       — no direct cost modelled (salary, GIRO count, ...)
 */
export type ActionCostKind =
  | "spend"
  | "premium"
  | "capital"
  | "transfer"
  | "eligibility"
  | "mixed"
  | "none";

export interface ActionCost {
  kind: ActionCostKind;
  /**
   * Annualised recurring cost for `spend` / `premium`, or the amount
   * committed/moved for `capital` / `transfer`. `null` for eligibility-only
   * changes (and `0` / `null` when there is no direct cost).
   */
  amount: number | null;
  /** Only spend + insurance count towards the annual running cost. */
  annualCost: number;
  /** `deltaYearly - annualCost`. Negative means the action is net-negative. */
  net: number;
  /** Ready-to-render summary of the commitment. */
  label: string;
  /** Optional caveat when the net uses an estimated or variable amount. */
  caveat?: string;
}

/** A profile rendered as a graph node, with its best bank. */
export interface OptimizeNode {
  profile: Profile;
  bankSlug: string;
  bankName: string;
  /** Effective interest rate of the best bank at this profile (percent). */
  eir: number;
  /** Yearly interest of the best bank at this profile (SGD). */
  yearly: number;
}

/** One selectable category for a grouped candidate requirement. */
export interface CandidateChoiceOption {
  field: keyof Profile;
  label: string;
  profile: Profile;
  changedFields: ChangedField[];
  cost: ActionCost;
  eir: number;
  yearly: number;
  deltaEir: number;
  deltaYearly: number;
}

/**
 * A requirement that can be met through several profile fields.
 *
 * DBS Multiplier's eligible-transaction amount can be satisfied by salary,
 * loan instalments, spending, insurance or investment. The candidate is the
 * selected option; `choice` exposes the alternatives.
 */
export interface CandidateChoice {
  label: string;
  /** Amount needed to reach the next eligible-transaction tier. */
  amount: number;
  options: CandidateChoiceOption[];
}

/** A one-step-better profile plus the action that reaches it. */
export interface CandidateNode extends OptimizeNode {
  /** Stable id derived from the canonical profile key. */
  id: string;
  changedFields: ChangedField[];
  cost: ActionCost;
  deltaEir: number;
  deltaYearly: number;
  /** Registry slugs whose requirements generated this profile. */
  sources: string[];
  /** Present when the requirement can be met through different fields. */
  choice?: CandidateChoice;
}

/** Ordered action fields for one bank/account; earlier = higher priority. */
export type ActionPriorityList = (keyof Profile)[];

/** Per-bank/account action priorities, keyed by bank slug. */
export type ActionPriorities = Record<string, ActionPriorityList>;

/** Everything the Optimize page needs for one focused profile. */
export interface OptimizeGraph {
  current: OptimizeNode;
  /** Immediate parent when drilled in, otherwise null. */
  previous: OptimizeNode | null;
  candidates: CandidateNode[];
}
