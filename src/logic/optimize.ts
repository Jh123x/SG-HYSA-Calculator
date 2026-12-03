/**
 * Optimize page logic — pure TypeScript, no React / MUI imports.
 *
 * The page answers: "given my current finances, what could I change to earn a
 * better rate, and what would I gain?" Each candidate is derived by probing
 * the *existing* interest functions (via the generated breakpoint cache) and
 * then verified with the real qualification rule. Nothing here is a
 * hand-authored per-bank threshold table.
 */

import { bankRegistry, deriveCurrentFromHistory } from "../banks";
import { FIELDS } from "../consts/fields";
import { DBS_MIN_MONTHLY_INVESTMENT } from "../banks/dbs/account/multiplier/interest";
import optimizeTablesJson from "../data/optimizeTables.json";
import {
  buildOptimizeLattice,
  computeSnapshotTable,
  type OptimizeTablesFile,
  type SnapshotTable,
} from "./optimizeProbe";
import { NewProfile, type Profile } from "../types/profile";
import type {
  ActionCost,
  ActionCostKind,
  ActionPriorities,
  ActionPriorityList,
  CandidateChoiceOption,
  CandidateNode,
  ChangedField,
  OptimizeGraph,
  OptimizeNode,
} from "../types/optimize";
import { DEFAULT_ACTION_PRIORITIES } from "./optimizePriorities";

const BANK_SLUGS = bankRegistry.accountSlugs;
const accountFor = (slug: string) => bankRegistry.requireAccount(slug);

const EPS = 1e-9;
const CANDIDATE_CACHE_LIMIT = 64;
const BANK_CACHE_LIMIT = 512;
const DBS_SLUG = "dbs-multiplier-account";

/** DBS Multiplier counts these fields towards eligible transactions. */
const DBS_ELIGIBLE_CATEGORIES: { field: keyof Profile; label: string }[] = [
  { field: "Salary", label: "Salary" },
  { field: "LoanInstallment", label: "Loan Installment" },
  { field: "Spending", label: "Spending" },
  { field: "Insurance", label: "Insurance" },
  { field: "Investment", label: "Investment" },
];

/**
 * DBS Multiplier's rate also depends on how many of these categories are
 * active. Salary raises the eligible-transaction total but is not one of them,
 * so it cannot open a category.
 */
const DBS_CATEGORY_FIELDS = DBS_ELIGIBLE_CATEGORIES.filter(
  (category) => category.field !== "Salary",
);

/**
 * Insurance and investment are yearly profile fields, but DBS counts only
 * one twelfth of them towards the monthly eligible-transaction total, for the
 * 12 months after the transaction.
 */
const DBS_YEARLY_FIELDS = new Set<keyof Profile>(["Insurance", "Investment"]);

/** Yearly field value needed to add `monthly` to DBS's monthly total. */
const dbsFieldDelta = (field: keyof Profile, monthly: number): number => {
  if (!DBS_YEARLY_FIELDS.has(field)) return monthly;
  const yearly = monthly * 12;
  if (field !== "Investment") return yearly;
  // An investment only counts once it clears DBS's S$100/month RSP minimum.
  return Math.max(yearly, DBS_MIN_MONTHLY_INVESTMENT * 12);
};

interface BankChoice {
  slug: string;
  name: string;
  /** Best EIR at the profile, as a percentage (e.g. 1.96). */
  eir: number;
  /** Best yearly interest at the profile (SGD). */
  yearly: number;
}

const NUMERIC_FIELDS = FIELDS.filter((f) => !f.isBoolean && f.key !== "Age");
const FIELD_KEYS = FIELDS.map((f) => f.key);

// ── Snapshot resolution ─────────────────────────────────────────────

interface ResolvedBank {
  interestFn: ReturnType<typeof deriveCurrentFromHistory>["interestFn"];
  lastUpdated: string;
}

const resolvedBanks = new Map<string, ResolvedBank>();

/** Resolve (and cache) the currently-effective rate function for a slug. */
function resolveBank(slug: string): ResolvedBank {
  const cached = resolvedBanks.get(slug);
  if (cached) return cached;
  const resolved = deriveCurrentFromHistory(accountFor(slug).history);
  resolvedBanks.set(slug, resolved);
  return resolved;
}

const snapshotTables = new Map<string, SnapshotTable>();
const optimizeTables = optimizeTablesJson as unknown as OptimizeTablesFile;

/**
 * Look up the precomputed breakpoint table for a slug's current snapshot.
 *
 * If a snapshot is missing (should be unreachable: the coverage test guards
 * every history entry), probe it on demand and log a warning.
 */
function getSnapshotTable(slug: string): SnapshotTable {
  const { interestFn, lastUpdated } = resolveBank(slug);
  const cacheKey = `${slug}@${lastUpdated}`;
  const cached = snapshotTables.get(cacheKey);
  if (cached) return cached;

  const shipped = optimizeTables.bySlug?.[slug]?.[lastUpdated];
  if (shipped) {
    snapshotTables.set(cacheKey, shipped);
    return shipped;
  }

  // eslint-disable-next-line no-console
  console.warn(
    `[optimize] Missing precomputed breakpoint table for "${slug}" @ ${lastUpdated}; probing on demand. Run \`npm run generate-optimize-tables\`.`,
  );
  const fallback = computeSnapshotTable(
    interestFn,
    buildOptimizeLattice([]),
  );
  snapshotTables.set(cacheKey, fallback);
  return fallback;
}

// ── Profile helpers ─────────────────────────────────────────────────

/** Always return a fresh, complete profile with all 15 fields. */
export function normalizeProfile(profile: Profile): Profile {
  return NewProfile(profile);
}

/**
 * Canonical field-by-field profile key. Order comes from `FIELDS`, not from
 * object insertion order, so two equal profiles always share a key.
 */
export function profileKey(profile: Profile): string {
  return FIELD_KEYS.map((key) => {
    const value = profile[key];
    return typeof value === "boolean" ? (value ? "1" : "0") : String(value);
  }).join("|");
}

function setField(
  profile: Profile,
  field: keyof Profile,
  value: number | boolean,
): Profile {
  return { ...profile, [field]: value } as Profile;
}

function diffProfiles(before: Profile, after: Profile): ChangedField[] {
  const changed: ChangedField[] = [];
  for (const field of FIELD_KEYS) {
    const from = before[field];
    const to = after[field];
    if (from !== to) changed.push({ field, from, to });
  }
  return changed;
}

function numericValue(profile: Profile, field: keyof Profile): number {
  return profile[field] as number;
}

/**
 * A one-unit increase to Insurance, Investment or LoanInstallment is the
 * minimum value that crosses a `> 0` threshold in the bank logic. Present it
 * as acquiring the product (buy insurance / buy investment / take a loan)
 * rather than as a $1 premium, outlay or installment.
 */
export function isSingleUnitPurchase(change: ChangedField): boolean {
  if (
    change.field !== "Insurance" &&
    change.field !== "Investment" &&
    change.field !== "LoanInstallment"
  ) {
    return false;
  }
  if (typeof change.from !== "number" || typeof change.to !== "number") {
    return false;
  }
  return change.to - change.from === 1;
}

function totalChange(candidate: CandidateNode): number {
  return candidate.changedFields.reduce((total, change) => {
    if (typeof change.to === "boolean") return total + 1;
    return total + Math.abs((change.to as number) - (change.from as number));
  }, 0);
}

// ── Best bank ───────────────────────────────────────────────────────

const bestBankCache = new Map<string, BankChoice>();

/**
 * `argmax` over `BANK_SLUGS` of EIR, tie-broken by yearly interest and then by
 * earlier registry position (the iteration order already guarantees the last
 * tie-break).
 */
export function bestBank(profile: Profile): BankChoice {
  const normalized = normalizeProfile(profile);
  const key = profileKey(normalized);
  const cached = bestBankCache.get(key);
  if (cached) return cached;

  let best: BankChoice | null = null;
  for (const slug of BANK_SLUGS) {
    const result = resolveBank(slug).interestFn(normalized);
    const eir = result.toYearlyPercent();
    const yearly = result.toYearly();

    if (
      best === null ||
      eir > best.eir + EPS ||
      (Math.abs(eir - best.eir) <= EPS && yearly > best.yearly + EPS)
    ) {
      best = { slug, name: accountFor(slug).name, eir, yearly };
    }
  }

  // `BANK_SLUGS` is never empty in this app; the fallback keeps types honest.
  const choice = best ?? { slug: "", name: "", eir: 0, yearly: 0 };
  cacheSet(bestBankCache, key, choice, BANK_CACHE_LIMIT);
  return choice;
}

function makeNode(profile: Profile): OptimizeNode {
  const best = bestBank(profile);
  return {
    profile,
    bankSlug: best.slug,
    bankName: best.name,
    eir: best.eir,
    yearly: best.yearly,
  };
}

// ── Cost model ──────────────────────────────────────────────────────

function formatMoney(value: number): string {
  return Math.round(value).toLocaleString("en-SG");
}

/**
 * Cost / commitment implied by a set of field changes.
 *
 * Only `Spending` and `Insurance` are annual running costs. Investment and
 * one-time-loan increases are committed capital, savings/account increases are
 * transfers, and boolean toggles are eligibility-dependent (fees unknown).
 */
export function buildCost(
  changedFields: ChangedField[],
  deltaYearly: number,
  options: { monthlyInvestment?: boolean } = {},
): ActionCost {
  let spendDelta = 0;
  let insuranceDelta = 0;
  let investmentDelta = 0;
  let oneTimeLoanDelta = 0;
  let transfer = 0;
  let hasEligibility = false;

  for (const change of changedFields) {
    if (typeof change.to === "boolean") {
      hasEligibility = true;
      continue;
    }
    const delta = (change.to as number) - (change.from as number);
    switch (change.field) {
      case "Spending":
        spendDelta += delta;
        break;
      case "Insurance":
        insuranceDelta += delta;
        break;
      case "Investment":
        investmentDelta += delta;
        break;
      case "OneTimeLoan":
        oneTimeLoanDelta += delta;
        break;
      case "Savings":
      case "MonthlyAccIncrease":
        transfer += delta;
        break;
      default:
        break;
    }
  }

  const spendAnnual = spendDelta * 12;
  const capital = investmentDelta + oneTimeLoanDelta;
  const annualCost = spendAnnual + insuranceDelta;

  const kinds: ActionCostKind[] = [];
  if (spendDelta > 0) kinds.push("spend");
  if (insuranceDelta > 0) kinds.push("premium");
  if (capital > 0) kinds.push("capital");
  if (transfer > 0) kinds.push("transfer");

  let kind: ActionCostKind;
  if (kinds.length === 0) {
    kind = hasEligibility ? "eligibility" : "none";
  } else if (kinds.length === 1) {
    kind = kinds[0];
  } else {
    kind = "mixed";
  }

  let amount: number | null = null;
  switch (kind) {
    case "spend":
      amount = spendAnnual;
      break;
    case "premium":
      amount = insuranceDelta;
      break;
    case "capital":
      amount = capital;
      break;
    case "transfer":
      amount = transfer;
      break;
    case "eligibility":
    case "none":
    default:
      amount = null;
  }

  const insurancePurchase = changedFields.some(
    (change) =>
      change.field === "Insurance" && isSingleUnitPurchase(change),
  );
  const capitalChanges = changedFields.filter(
    (change) =>
      change.field === "Investment" || change.field === "OneTimeLoan",
  );
  const investmentPurchase =
    capitalChanges.length === 1 &&
    isSingleUnitPurchase(capitalChanges[0]);
  const loanPurchase = changedFields.some(
    (change) =>
      change.field === "LoanInstallment" &&
      isSingleUnitPurchase(change),
  );

  const parts: string[] = [];
  if (spendDelta !== 0) {
    parts.push(
      `Spends $${formatMoney(Math.abs(spendAnnual))}/yr ${
        spendDelta > 0 ? "more" : "less"
      }`,
    );
  }
  if (insuranceDelta !== 0) {
    parts.push(
      insurancePurchase
        ? "Buy insurance"
        : `Pays $${formatMoney(Math.abs(insuranceDelta))}/yr ${
            insuranceDelta > 0 ? "more" : "less"
          } in premiums`,
    );
  }
  if (investmentDelta !== 0) {
    if (investmentPurchase) {
      parts.push("Buy investment");
    } else if (options.monthlyInvestment) {
      // DBS recognises an investment monthly (1/12 of the yearly field), so a
      // monthly commitment is the amount the user has to set up.
      parts.push(
        `Invests $${formatMoney(Math.abs(investmentDelta) / 12)}/mo ${
          investmentDelta > 0 ? "more" : "less"
        }`,
      );
    } else {
      // The profile field holds yearly contributions for the other banks.
      parts.push(
        `Invests $${formatMoney(Math.abs(investmentDelta))}/yr ${
          investmentDelta > 0 ? "more" : "less"
        }`,
      );
    }
  }
  if (oneTimeLoanDelta !== 0) {
    parts.push(
      `${oneTimeLoanDelta > 0 ? "Commits" : "Frees"} $${formatMoney(
        Math.abs(oneTimeLoanDelta),
      )} capital`,
    );
  }
  if (transfer !== 0) {
    parts.push(
      `Moves $${formatMoney(Math.abs(transfer))} ${
        transfer > 0 ? "in" : "out"
      }`,
    );
  }
  if (loanPurchase) parts.push("Take a loan");

  let label: string;
  if (parts.length > 0) {
    label = parts.join(" · ");
  } else if (hasEligibility) {
    label = "Eligibility-dependent — fees not modelled";
  } else {
    label = "No direct cost modelled";
  }

  return {
    kind,
    amount,
    annualCost,
    net: deltaYearly - annualCost,
    label,
    caveat: insurancePurchase
      ? "Insurance costs may vary; the net uses a $1 premium estimate."
      : undefined,
  };
}

// ── Candidate generation ────────────────────────────────────────────

interface CandidateDraft {
  profile: Profile;
}

/**
 * Find the smallest integer savings value in `(start, end]` whose product EIR
 * beats `eir0`. Within a tier the marginal rate is constant, so EIR is
 * monotone and the predicate is false→true at most once; bisection is safe.
 */
function smallestQualifyingSaving(
  slug: string,
  profile: Profile,
  start: number,
  end: number,
  eir0: number,
): number | null {
  const low0 = start + 1;
  if (low0 > end) return null;

  const interestFn = resolveBank(slug).interestFn;
  const eirAt = (savings: number): number =>
    interestFn(setField(profile, "Savings", savings)).toYearlyPercent();

  if (!(eirAt(end) > eir0 + EPS)) return null;

  let low = low0;
  let high = end;
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2);
    if (eirAt(mid) > eir0 + EPS) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }
  return low;
}

/**
 * Build a verified candidate for a product's action profile.
 *
 * The global qualification rule is applied here:
 *   eir1 > eir0 && yearly1 >= yearly0
 */
function buildCandidate(
  sourceSlug: string,
  before: Profile,
  after: Profile,
  eir0: number,
  yearly0: number,
): CandidateNode | null {
  const best = bestBank(after);
  if (!(best.eir > eir0 + EPS)) return null;
  if (!(best.yearly >= yearly0 - EPS)) return null;

  const changedFields = diffProfiles(before, after);
  if (changedFields.length === 0) return null;

  const deltaYearly = best.yearly - yearly0;
  return {
    id: profileKey(after),
    profile: after,
    bankSlug: best.slug,
    bankName: best.name,
    eir: best.eir,
    yearly: best.yearly,
    deltaEir: best.eir - eir0,
    deltaYearly,
    changedFields,
    cost: buildCost(changedFields, deltaYearly),
    sources: [sourceSlug],
  };
}

/**
 * The candidate's lowest-priority field. Using the worst field means a
 * compound action that touches Insurance is treated as an Insurance action,
 * even if it also changes a high-priority field.
 */
function priorityRank(
  candidate: CandidateNode,
  priority: ActionPriorityList,
): number {
  let rank = -1;
  for (const change of candidate.changedFields) {
    const index = priority.indexOf(change.field);
    const fieldRank = index === -1 ? Number.POSITIVE_INFINITY : index;
    if (fieldRank > rank) rank = fieldRank;
  }
  return rank < 0 ? Number.POSITIVE_INFINITY : rank;
}

/**
 * Pick the best action for one product:
 *  - highest-priority changed field wins (per-account priority list);
 *  - within the same priority, highest product EIR;
 *  - then fewer changed fields, then smaller total change.
 */
function pickBestForProduct(
  slug: string,
  candidates: CandidateNode[],
  priority: ActionPriorityList,
): CandidateNode | null {
  if (candidates.length === 0) return null;
  const interestFn = resolveBank(slug).interestFn;

  const sorted = [...candidates].sort((a, b) => {
    const aRank = priorityRank(a, priority);
    const bRank = priorityRank(b, priority);
    if (aRank !== bRank) return aRank < bRank ? -1 : 1;

    const aEir = interestFn(a.profile).toYearlyPercent();
    const bEir = interestFn(b.profile).toYearlyPercent();
    if (Math.abs(bEir - aEir) > EPS) return bEir - aEir;

    if (a.changedFields.length !== b.changedFields.length) {
      return a.changedFields.length - b.changedFields.length;
    }

    const change = totalChange(a) - totalChange(b);
    if (change !== 0) return change;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });

  return sorted[0];
}

function* combinations<T>(
  items: T[],
  size: number,
  start = 0,
  prefix: T[] = [],
): Generator<T[]> {
  if (prefix.length === size) {
    yield prefix;
    return;
  }
  const remaining = size - prefix.length;
  for (let i = start; i <= items.length - remaining; i++) {
    yield* combinations(items, size, i + 1, [...prefix, items[i]]);
  }
}

/**
 * Compound actions for a product with no qualifying single-field action.
 *
 * Iterative deepening over subsets of the fields with a recorded breakpoint
 * for this product, with no fixed cap. In practice this codebase never needs
 * k = 2.
 */
function compoundCandidate(
  slug: string,
  profile: Profile,
  table: SnapshotTable,
  eir0: number,
  yearly0: number,
  priority: ActionPriorityList,
): CandidateNode | null {
  const interestFn = resolveBank(slug).interestFn;
  const options: { field: keyof Profile; value: number | boolean }[] = [];

  // Candidate fields come from the probed table: a field with a recorded
  // breakpoint demonstrably affects this product's yearly interest.
  for (const meta of NUMERIC_FIELDS) {
    const breakpoints = table[meta.key];
    if (!Array.isArray(breakpoints)) continue;
    const current = numericValue(profile, meta.key);
    const next = (breakpoints as number[]).find((value) => value > current);
    if (next !== undefined) options.push({ field: meta.key, value: next });
  }

  for (const key of table.booleans) {
    const field = key as keyof Profile;
    if (profile[field] === false) options.push({ field, value: true });
  }

  for (let size = 2; size <= options.length; size++) {
    const qualifying: CandidateNode[] = [];

    for (const combo of combinations(options, size)) {
      let after = profile;
      for (const option of combo) {
        after = setField(after, option.field, option.value);
      }

      // Cheap pre-filter: if this product's own rate does not improve, the
      // action is not an action "for this product".
      if (interestFn(after).toYearlyPercent() <= eir0 + EPS) continue;

      const candidate = buildCandidate(slug, profile, after, eir0, yearly0);
      if (candidate) qualifying.push(candidate);
    }

    if (qualifying.length > 0) {
      return pickBestForProduct(slug, qualifying, priority);
    }
  }

  return null;
}

/**
 * At most one candidate per product (the best qualifying action for it).
 */
function bestCandidateForProduct(
  slug: string,
  profile: Profile,
  eir0: number,
  yearly0: number,
  priority: ActionPriorityList,
): CandidateNode | null {
  const interestFn = resolveBank(slug).interestFn;
  const table = getSnapshotTable(slug);
  const drafts: CandidateDraft[] = [];

  // Single-field numeric actions.
  for (const meta of NUMERIC_FIELDS) {
    const raw = table[meta.key];
    if (!Array.isArray(raw) || raw.length === 0) continue;

    const current = numericValue(profile, meta.key);
    const above = (raw as number[]).filter((value) => value > current);
    if (above.length === 0) continue;

    if (meta.key === "Savings") {
      let intervalStart = current;
      for (const breakpoint of above) {
        const savings = smallestQualifyingSaving(
          slug,
          profile,
          intervalStart,
          breakpoint,
          eir0,
        );
        if (savings !== null) {
          drafts.push({ profile: setField(profile, "Savings", savings) });
          break;
        }
        intervalStart = breakpoint;
      }
      continue;
    }

    for (const value of above) {
      const after = setField(profile, meta.key, value);
      if (interestFn(after).toYearlyPercent() > eir0 + EPS) {
        drafts.push({ profile: after });
        break;
      }
    }
  }

  // Boolean toggles: cost/eligibility is not modelled.
  for (const key of table.booleans) {
    const field = key as keyof Profile;
    if (profile[field] === false) {
      drafts.push({ profile: setField(profile, field, true) });
    }
  }

  const candidates: CandidateNode[] = [];
  for (const draft of drafts) {
    const candidate = buildCandidate(
      slug,
      profile,
      draft.profile,
      eir0,
      yearly0,
    );
    if (candidate) candidates.push(candidate);
  }

  const best = pickBestForProduct(slug, candidates, priority);
  if (best) return best;

  return compoundCandidate(slug, profile, table, eir0, yearly0, priority);
}

function mergeSources(a: string[], b: string[]): string[] {
  const merged = new Set([...a, ...b]);
  return [...merged].sort(
    (left, right) => BANK_SLUGS.indexOf(left) - BANK_SLUGS.indexOf(right),
  );
}

/** Dedupe converging actions by profile key and sort the result deterministically. */
function dedupeAndSort(candidates: CandidateNode[]): CandidateNode[] {
  const byProfile = new Map<string, CandidateNode>();

  for (const candidate of candidates) {
    const existing = byProfile.get(candidate.id);
    if (existing) {
      existing.sources = mergeSources(existing.sources, candidate.sources);
    } else {
      byProfile.set(candidate.id, {
        ...candidate,
        sources: mergeSources(candidate.sources, []),
      });
    }
  }

  return [...byProfile.values()].sort((a, b) => {
    if (Math.abs(b.eir - a.eir) > EPS) return b.eir - a.eir;
    if (Math.abs(b.yearly - a.yearly) > EPS) return b.yearly - a.yearly;
    const change = totalChange(a) - totalChange(b);
    if (change !== 0) return change;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

const candidateCache = new Map<string, CandidateNode[]>();

const OFFSET_FIELDS: (keyof Profile)[] = [
  "Spending",
  "Insurance",
  "Investment",
  "OneTimeLoan",
];

interface CostOffset {
  profile: Profile;
  annualSaving: number;
  capitalSaving: number;
}

/**
 * Look for a single other cost-bearing field that can be reduced without
 * losing the candidate's source-bank rate. The reduction is folded into the
 * same action so its saving offsets the action's cost.
 *
 * Savings is never reduced. The source rate and self-best status must remain
 * unchanged; only the cost/commitment should improve.
 */
function addCostOffset(
  candidate: CandidateNode,
  before: Profile,
  eir0: number,
  yearly0: number,
  sourceSlug: string,
): CandidateNode {
  if (candidate.bankSlug !== sourceSlug) return candidate;

  const hasCostToOffset =
    candidate.cost.annualCost > EPS ||
    candidate.cost.kind === "capital" ||
    candidate.cost.kind === "mixed";
  if (!hasCostToOffset) return candidate;

  const sourceFn = resolveBank(sourceSlug).interestFn;
  const sourceEir = sourceFn(candidate.profile).toYearlyPercent();
  const table = getSnapshotTable(sourceSlug);
  const changedFields = new Set(
    candidate.changedFields.map((change) => change.field),
  );

  let best: CostOffset | null = null;

  for (const field of OFFSET_FIELDS) {
    if (changedFields.has(field)) continue;

    const current = numericValue(candidate.profile, field);
    if (current <= 0) continue;

    const values = new Set<number>([0]);
    const breakpoints = table[field];
    if (Array.isArray(breakpoints)) {
      for (const breakpoint of breakpoints as number[]) {
        if (breakpoint < current) values.add(breakpoint);
      }
    }

    for (const value of values) {
      const after = setField(candidate.profile, field, value);
      if (Math.abs(sourceFn(after).toYearlyPercent() - sourceEir) > EPS) {
        continue;
      }

      const bestAfter = bestBank(after);
      if (bestAfter.slug !== sourceSlug) continue;
      if (!(bestAfter.eir > eir0 + EPS)) continue;
      if (!(bestAfter.yearly >= yearly0 - EPS)) continue;

      const delta = current - value;
      const annualSaving =
        field === "Spending"
          ? delta * 12
          : field === "Insurance"
            ? delta
            : 0;
      const capitalSaving =
        field === "Investment" || field === "OneTimeLoan" ? delta : 0;

      if (annualSaving <= 0 && capitalSaving <= 0) continue;

      if (
        !best ||
        annualSaving > best.annualSaving + EPS ||
        (Math.abs(annualSaving - best.annualSaving) <= EPS &&
          capitalSaving > best.capitalSaving + EPS)
      ) {
        best = { profile: after, annualSaving, capitalSaving };
      }
    }
  }

  if (!best) return candidate;

  const updated = buildCandidate(
    sourceSlug,
    before,
    best.profile,
    eir0,
    yearly0,
  );
  return updated ?? candidate;
}

/** One selectable field value for a grouped DBS action. */
interface DbsChoice {
  field: keyof Profile;
  label: string;
  profile: Profile;
}

/**
 * Build one grouped DBS action: a shared amount plus one option per eligible
 * field.
 *
 * Options are ranked by DBS's *own* rate, not by whichever bank happens to be
 * best at the option's profile. A category can raise DBS's rate even when a
 * different bank would pay more at the resulting profile (topping up insurance
 * also feeds OCBC 360's insurance bonus, for example), and hiding that option
 * kept the picker down to a single category. Each option still has to beat the
 * best bank's current EIR without lowering its yearly interest, like any other
 * candidate.
 */
function dbsGroupedCandidate(
  profile: Profile,
  eir0: number,
  yearly0: number,
  priority: ActionPriorityList,
  label: string,
  amount: number,
  choices: DbsChoice[],
  id: string,
): CandidateNode | null {
  const interestFn = resolveBank(DBS_SLUG).interestFn;
  const currentEir = interestFn(profile).toYearlyPercent();
  const options: CandidateChoiceOption[] = [];

  for (const choice of choices) {
    const result = interestFn(choice.profile);
    const eir = result.toYearlyPercent();
    if (!(eir > currentEir + EPS)) continue;
    if (!(eir > eir0 + EPS)) continue;

    const yearly = result.toYearly();
    if (!(yearly >= yearly0 - EPS)) continue;

    const changedFields = diffProfiles(profile, choice.profile);
    if (changedFields.length === 0) continue;

    options.push({
      field: choice.field,
      label: choice.label,
      profile: choice.profile,
      changedFields,
      cost: buildCost(changedFields, yearly - yearly0, {
        monthlyInvestment: true,
      }),
      eir,
      yearly,
      deltaEir: eir - eir0,
      deltaYearly: yearly - yearly0,
    });
  }

  if (options.length === 0) return null;

  const rank = (field: keyof Profile): number => {
    const index = priority.indexOf(field);
    return index === -1 ? Number.POSITIVE_INFINITY : index;
  };

  options.sort((a, b) => {
    const aRank = rank(a.field);
    const bRank = rank(b.field);
    if (aRank !== bRank) return aRank < bRank ? -1 : 1;
    if (Math.abs(a.cost.net - b.cost.net) > EPS) {
      return b.cost.net - a.cost.net;
    }
    return b.eir - a.eir;
  });

  const base = options[0]!;

  return {
    id,
    profile: base.profile,
    bankSlug: DBS_SLUG,
    bankName: accountFor(DBS_SLUG).name,
    eir: base.eir,
    yearly: base.yearly,
    deltaEir: base.deltaEir,
    deltaYearly: base.deltaYearly,
    changedFields: base.changedFields,
    cost: base.cost,
    sources: [DBS_SLUG],
    choice: { label, amount, options },
  };
}

/**
 * DBS Multiplier's eligible-transaction total can be topped up through any of
 * five fields. Build one grouped candidate for the gap to the next tier, with
 * a selectable category for each valid way of closing that gap.
 *
 * Salary contributes to the total but not to DBS's category count; the other
 * fields can also add a category when they move from zero. That is why every
 * option is verified separately instead of treating the categories as
 * interchangeable.
 */
function dbsEligibleCandidate(
  profile: Profile,
  eir0: number,
  yearly0: number,
  priority: ActionPriorityList,
): CandidateNode | null {
  const total =
    numericValue(profile, "Salary") +
    numericValue(profile, "LoanInstallment") +
    numericValue(profile, "Spending") +
    numericValue(profile, "Insurance") +
    numericValue(profile, "Investment");

  const target =
    total < 500
      ? 500
      : total < 15_000
        ? 15_000
        : total < 30_000
          ? 30_000
          : null;
  if (target === null) return null;

  const amount = target - total;
  if (amount <= EPS) return null;

  return dbsGroupedCandidate(
    profile,
    eir0,
    yearly0,
    priority,
    "Eligible Transaction",
    amount,
    DBS_ELIGIBLE_CATEGORIES.map(({ field, label }) => ({
      field,
      label,
      profile: setField(
        profile,
        field,
        numericValue(profile, field) + dbsFieldDelta(field, amount),
      ),
    })),
    `dbs-eligible-${target}-${profileKey(profile)}`,
  );
}

/**
 * DBS Multiplier pays more for every extra category of eligible transactions,
 * even when the eligible-transaction total is already at the top tier
 * (salary alone can max it out). Any positive amount opens a category, so the
 * action is the first breakpoint the rate function records for that field.
 */
function dbsCategoryCandidate(
  profile: Profile,
  eir0: number,
  yearly0: number,
  priority: ActionPriorityList,
): CandidateNode | null {
  const table = getSnapshotTable(DBS_SLUG);
  const choices: DbsChoice[] = [];
  const amounts: number[] = [];

  for (const { field, label } of DBS_CATEGORY_FIELDS) {
    const current = numericValue(profile, field);
    if (current > 0) continue;

    const breakpoints = table[field];
    if (!Array.isArray(breakpoints)) continue;
    const next = (breakpoints as number[]).find((value) => value > current);
    if (next === undefined) continue;

    choices.push({ field, label, profile: setField(profile, field, next) });
    amounts.push(next - current);
  }

  if (choices.length === 0) return null;

  return dbsGroupedCandidate(
    profile,
    eir0,
    yearly0,
    priority,
    "Eligible Category",
    Math.min(...amounts),
    choices,
    `dbs-category-${profileKey(profile)}`,
  );
}

const SAVINGS_ACTION_BLOCK = 1_000;

/**
 * A tiny Savings bump (usually the $1 minimum used to cross a rate threshold)
 * is not an actionable amount. Promote it to a round block when the same bank
 * stays best and the block does not lower its rate. The block can improve the
 * EIR slightly because the extra balance earns interest; that is still the
 * same bank's conditions, not a loss.
 */
function applySavingsBlock(
  candidate: CandidateNode,
  before: Profile,
  eir0: number,
  yearly0: number,
): CandidateNode {
  if (candidate.changedFields.length !== 1) return candidate;
  const change = candidate.changedFields[0];
  if (change.field !== "Savings") return candidate;
  if (Number(change.to) - Number(change.from) > 1 + EPS) return candidate;

  const sourceSlug = candidate.sources[0];
  if (!sourceSlug) return candidate;

  const table = getSnapshotTable(sourceSlug);
  const savingsBreakpoints = Array.isArray(table.Savings)
    ? (table.Savings as number[])
    : [];
  const nextBracket = savingsBreakpoints.find(
    (breakpoint) => breakpoint > before.Savings,
  );
  // Use the fixed block, but never cross the next Savings bracket. At the
  // top of a bracket the capped amount can be smaller than the block.
  const fixedTarget = before.Savings + SAVINGS_ACTION_BLOCK;
  const cappedTarget =
    nextBracket !== undefined ? Math.min(fixedTarget, nextBracket) : fixedTarget;

  const targets = [cappedTarget];
  if (
    nextBracket !== undefined &&
    cappedTarget === nextBracket &&
    nextBracket - 1 > candidate.profile.Savings
  ) {
    // The boundary itself may change the bank/rate; try the last dollar
    // inside the current bracket before falling back to the $1 minimum.
    targets.push(nextBracket - 1);
  }

  for (const target of targets) {
    if (target <= candidate.profile.Savings) continue;
    const after = setField(candidate.profile, "Savings", target);

    const sourceFn = resolveBank(sourceSlug).interestFn;
    const sourceEir = sourceFn(candidate.profile).toYearlyPercent();
    if (sourceFn(after).toYearlyPercent() < sourceEir - EPS) continue;

    const bestAfter = bestBank(after);
    if (bestAfter.slug !== candidate.bankSlug) continue;
    if (bestAfter.eir < candidate.eir - EPS) continue;

    const updated = buildCandidate(sourceSlug, before, after, eir0, yearly0);
    if (updated) return updated;
  }

  return candidate;
}

function computeCandidates(
  profile: Profile,
  priorities: ActionPriorities,
): CandidateNode[] {
  const base = bestBank(profile);
  const perProduct: CandidateNode[] = [];

  for (const slug of BANK_SLUGS) {
    const priority =
      priorities[slug] ?? DEFAULT_ACTION_PRIORITIES[slug] ?? [];

    if (slug === DBS_SLUG) {
      // One DBS action at a time: the gap to the next eligible-transaction
      // tier, or — when the total is already at the top tier — the cheapest
      // way to open one more category.
      const candidate =
        dbsEligibleCandidate(profile, base.eir, base.yearly, priority) ??
        dbsCategoryCandidate(profile, base.eir, base.yearly, priority);
      if (candidate) perProduct.push(candidate);
      continue;
    }

    const candidate = bestCandidateForProduct(
      slug,
      profile,
      base.eir,
      base.yearly,
      priority,
    );
    if (candidate) {
      const blocked = applySavingsBlock(
        candidate,
        profile,
        base.eir,
        base.yearly,
      );
      perProduct.push(
        candidate.bankSlug === slug
          ? addCostOffset(blocked, profile, base.eir, base.yearly, slug)
          : blocked,
      );
    }
  }

  // Only keep actions where the account whose requirement produced the
  // action is also the best bank at the resulting profile. Otherwise the row
  // would advertise a different bank's rate under this account's condition.
  return dedupeAndSort(perProduct).filter((candidate) =>
    candidate.sources.includes(candidate.bankSlug),
  );
}

/** Stable cache key for a priority configuration. */
function prioritiesKey(priorities: ActionPriorities): string {
  return BANK_SLUGS.map(
    (slug) => `${slug}:${(priorities[slug] ?? []).join(",")}`,
  ).join(";");
}

/**
 * Build the graph for a focused profile.
 *
 * `previousProfile` is the immediate parent when drilled in; it is rendered
 * dimmed below the current node and is never used for candidate generation.
 */
export function buildOptimizeGraph(
  profile: Profile,
  previousProfile: Profile | null = null,
  priorities: ActionPriorities = DEFAULT_ACTION_PRIORITIES,
): OptimizeGraph {
  const currentProfile = normalizeProfile(profile);
  const key = `${profileKey(currentProfile)}||${prioritiesKey(priorities)}`;

  let candidates = candidateCache.get(key);
  if (!candidates) {
    candidates = computeCandidates(currentProfile, priorities);
    cacheSet(candidateCache, key, candidates, CANDIDATE_CACHE_LIMIT);
  }

  return {
    current: makeNode(currentProfile),
    previous: previousProfile
      ? makeNode(normalizeProfile(previousProfile))
      : null,
    candidates,
  };
}

/** Exposed for tests: drop memoised best-bank / candidate results. */
export function clearOptimizeCaches(): void {
  candidateCache.clear();
  bestBankCache.clear();
  snapshotTables.clear();
  resolvedBanks.clear();
}

function cacheSet<K, V>(
  cache: Map<K, V>,
  key: K,
  value: V,
  limit: number,
): void {
  if (cache.size >= limit) {
    const oldest = cache.keys().next().value;
    if (oldest !== undefined) cache.delete(oldest);
  }
  cache.set(key, value);
}
