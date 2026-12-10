/**
 * Two-account comparison scoring.
 *
 * Pure data + scoring for `/compare`. Nothing here imports React or MUI so the
 * rubric can be unit-tested and reused by any presentation layer.
 *
 * The score is deliberately transparent and weighs the things a saver can
 * actually compare with this calculator:
 *
 *   - interest earned at the visitor's profile (60),
 *   - how much of the account's available bonus the profile already meets (15),
 *   - simplicity, i.e. how many tracked conditions the account has (10),
 *   - rate stability over the last twelve months (10),
 *   - MAS-regulated bank protection (5).
 *
 * Scores are relative to the best EIR available for the same profile, so 60/60
 * on the interest component means "the best rate this calculator tracks for
 * you", not an arbitrary 4%-style benchmark.
 */

import { bankRegistry, deriveCurrentFromHistory } from "@/banks";
import type { Account } from "@/banks/core/account";
import type { FinancialInstitution } from "@/banks/core/financial_institution";
import type { MasRegistration } from "@/banks/core/mas_registration";
import { formatDate, parseISODate, todayISO } from "./dates";
import { NewProfile, type Profile } from "@/types/profile";

const EPS = 1e-9;

export const COMPARE_SCORE_WEIGHTS = {
  rate: 60,
  fit: 15,
  simplicity: 10,
  stability: 10,
  protection: 5,
} as const;

export type ScoreKey = keyof typeof COMPARE_SCORE_WEIGHTS;

/** Maximum points available for each component, in display order. */
export const SCORE_PARTS: readonly {
  key: ScoreKey;
  label: string;
  max: number;
}[] = [
  { key: "rate", label: "Interest earned", max: COMPARE_SCORE_WEIGHTS.rate },
  { key: "fit", label: "Conditions met", max: COMPARE_SCORE_WEIGHTS.fit },
  { key: "simplicity", label: "Simplicity", max: COMPARE_SCORE_WEIGHTS.simplicity },
  { key: "stability", label: "Rate stability", max: COMPARE_SCORE_WEIGHTS.stability },
  { key: "protection", label: "MAS-regulated", max: COMPARE_SCORE_WEIGHTS.protection },
];

/** A score of 0–100 with its component breakdown. */
export type ScoreBreakdown = Record<ScoreKey, number> & { total: number };

/** Per-account rate for one profile, plus the market-best EIR. */
export interface ProfileRates {
  /** Current EIR (%) keyed by account slug. */
  eirs: ReadonlyMap<string, number>;
  /** Highest current EIR (%) across every tracked account for this profile. */
  benchmarkEir: number;
}

/** The data the compare page needs for one side of the comparison. */
export interface CompareAccount {
  slug: string;
  name: string;
  institutionName: string;
  institutionId: string;
  institutionPath: string;
  accountPath: string;
  institutionWebsite: string;
  productUrl: string;
  mas?: MasRegistration;
  isMasRegulated: boolean;

  /** EIR for the visitor's profile, as a percentage. */
  eir: number;
  /** Yearly interest for the visitor's savings, in SGD. */
  yearly: number;
  /** Monthly interest for the visitor's savings, in SGD. */
  monthly: number;

  /** EIR with every bonus field at zero (balance only). */
  baseEir: number;
  /** EIR with every bonus field maxed out at the same balance. */
  maxEir: number;
  /** Share of the available bonus the profile captures (0–1). */
  conditionFit: number;

  /** Conditions the rate reads, excluding the balance itself. */
  conditions: readonly string[];
  conditionCount: number;
  ageDependent: boolean;

  /** Effective date of the current snapshot, or a placeholder string. */
  lastUpdated: string;
  /** Number of dated snapshots on record. */
  changesTracked: number;
  /** Snapshots effective in the last 365 days. */
  recentChanges: number;

  score: ScoreBreakdown;
  /** Registry display order, used only as a deterministic tie-break. */
  order: number;
}

export interface CompareResult {
  accounts: readonly [CompareAccount, CompareAccount];
  winner: CompareAccount;
  runnerUp: CompareAccount;
  /** Winner's lead in points (never negative). */
  margin: number;
  benchmarkEir: number;
}

export interface ScoreInputs {
  eir: number;
  benchmarkEir: number;
  conditionFit: number;
  conditionCount: number;
  recentChanges: number;
  isMasRegulated: boolean;
}

const MAX_CONDITIONS_FOR_SIMPLICITY = 6;
const MAX_CHANGES_FOR_STABILITY = 6;

/**
 * Profile with every bonus field maxed out, used to measure how much of an
 * account's conditional bonus the visitor's real profile captures. The balance
 * is held at the visitor's savings because the comparison is for their balance.
 */
function maxBonusProfile(savings: number): Profile {
  return NewProfile({
    Savings: savings,
    Age: 99,
    Salary: 100_000,
    Spending: 100_000,
    Investment: 1_000_000,
    Insurance: 1_000_000,
    GiroTransactions: 100,
    MonthlyAccIncrease: 100_000,
    LoanInstallment: 1_000_000,
    OneTimeLoan: 1_000_000,
    IsNTUCMember: true,
    ReferredCustomer: true,
    IsShopeeVip: true,
    PayNowReceived: 100_000,
    FXSpend: 100_000,
  });
}

function clamp(value: number, min = 0, max = 1): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function round1(value: number): number {
  const rounded = Math.round(value * 10) / 10;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function percentOf(result: { toYearlyPercent(): number }): number {
  const value = result.toYearlyPercent();
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

/** Score one account from already-computed metrics. */
export function scoreAccount({
  eir,
  benchmarkEir,
  conditionFit,
  conditionCount,
  recentChanges,
  isMasRegulated,
}: ScoreInputs): ScoreBreakdown {
  const rateRatio =
    benchmarkEir > 0 && Number.isFinite(eir) ? clamp(eir / benchmarkEir) : 0;

  const rate = round1(COMPARE_SCORE_WEIGHTS.rate * rateRatio);
  const fit = round1(COMPARE_SCORE_WEIGHTS.fit * clamp(conditionFit));
  const simplicity = round1(
    COMPARE_SCORE_WEIGHTS.simplicity *
      (1 - clamp(conditionCount / MAX_CONDITIONS_FOR_SIMPLICITY)),
  );
  const stability = round1(
    COMPARE_SCORE_WEIGHTS.stability *
      (1 - clamp(recentChanges / MAX_CHANGES_FOR_STABILITY)),
  );
  const protection = isMasRegulated ? COMPARE_SCORE_WEIGHTS.protection : 0;

  return {
    rate,
    fit,
    simplicity,
    stability,
    protection,
    total: round1(rate + fit + simplicity + stability + protection),
  };
}

/**
 * Current EIR for every account plus the highest one, both for one profile.
 *
 * The map powers the account pickers; the benchmark is the denominator of the
 * interest component so the winner of a strong pair can reach the full 60.
 */
export function currentRatesForProfile(profile: Profile): ProfileRates {
  const eirs = new Map<string, number>();
  let benchmarkEir = 0;

  for (const account of bankRegistry.accounts) {
    const { interestFn } = deriveCurrentFromHistory(account.history);
    const eir = percentOf(interestFn(profile));
    eirs.set(account.slug, eir);
    if (eir > benchmarkEir) benchmarkEir = eir;
  }

  return { eirs, benchmarkEir };
}

function recentChangeCount(account: Account, today: string): number {
  const cutoff = parseISODate(today);
  cutoff.setFullYear(cutoff.getFullYear() - 1);
  const cutoffIso = formatDate(cutoff);

  return account.history.filter(
    (snapshot) =>
      snapshot.effectiveDate > cutoffIso && snapshot.effectiveDate <= today,
  ).length;
}

function conditionFitFor(
  profile: Profile,
  eir: number,
  interestFn: ReturnType<typeof deriveCurrentFromHistory>["interestFn"],
): { baseEir: number; maxEir: number; conditionFit: number } {
  const baseEir = percentOf(interestFn(NewProfile({ Savings: profile.Savings })));
  const maxEir = percentOf(
    interestFn(maxBonusProfile(profile.Savings)),
  );

  // An account that pays nothing for this balance (e.g. a minimum-balance or
  // age gate) should not collect the "conditions met" points.
  if (eir <= 0) {
    return { baseEir, maxEir, conditionFit: 0 };
  }

  const span = Math.max(0, maxEir - baseEir);
  if (span <= EPS || maxEir <= baseEir + 0.01) {
    // No conditional bonus to capture; the rate is unconditional at this
    // balance, so the profile trivially meets everything.
    return { baseEir, maxEir, conditionFit: 1 };
  }

  return {
    baseEir,
    maxEir,
    conditionFit: clamp((eir - baseEir) / span),
  };
}

function buildCompareAccount(
  slug: string,
  profile: Profile,
  rates: ProfileRates,
  today: string,
): CompareAccount {
  const account = bankRegistry.requireAccount(slug);
  const institution: FinancialInstitution | undefined =
    bankRegistry.getInstitutionForAccount(slug);
  const { interestFn, lastUpdated } = deriveCurrentFromHistory(account.history);

  const result = interestFn(profile);
  const eir = rates.eirs.get(slug) ?? percentOf(result);
  const { baseEir, maxEir, conditionFit } = conditionFitFor(
    profile,
    eir,
    interestFn,
  );

  // The balance itself is not a condition the visitor can "meet"; every
  // account reads Savings, so leaving it in would flatten the simplicity score.
  const conditions = account.factors.filter((factor) => factor !== "Savings");
  const conditionCount = conditions.length;
  const recentChanges = recentChangeCount(account, today);
  const isMasRegulated = institution?.mas !== undefined;

  return {
    slug,
    name: account.name,
    institutionName: institution?.name ?? "",
    institutionId: institution?.id ?? "",
    institutionPath: institution
      ? bankRegistry.getInstitutionPath(institution)
      : "/",
    accountPath: bankRegistry.getAccountPath(slug) ?? "/",
    institutionWebsite: institution?.website ?? "",
    productUrl: account.url,
    mas: institution?.mas,
    isMasRegulated,
    eir,
    yearly: result.toYearly(),
    monthly: result.toMonthly(),
    baseEir,
    maxEir,
    conditionFit,
    conditions,
    conditionCount,
    ageDependent: account.isAgeDependent,
    lastUpdated,
    changesTracked: account.history.length,
    recentChanges,
    score: scoreAccount({
      eir,
      benchmarkEir: rates.benchmarkEir,
      conditionFit,
      conditionCount,
      recentChanges,
      isMasRegulated,
    }),
    order: bankRegistry.accountSlugs.indexOf(slug),
  };
}

function compareRank(a: CompareAccount, b: CompareAccount): number {
  const totalDiff = a.score.total - b.score.total;
  if (Math.abs(totalDiff) > 0.05) return totalDiff;

  const eirDiff = a.eir - b.eir;
  if (Math.abs(eirDiff) > EPS) return eirDiff;

  const fitDiff = a.conditionFit - b.conditionFit;
  if (Math.abs(fitDiff) > EPS) return fitDiff;

  if (a.conditionCount !== b.conditionCount) {
    return b.conditionCount - a.conditionCount;
  }

  // Earlier registry position wins the final tie.
  return b.order - a.order;
}

/** Build both sides, their scores and the recommendation. */
export function buildComparison(
  pair: readonly [string, string],
  profile: Profile,
  rates: ProfileRates = currentRatesForProfile(profile),
): CompareResult {
  const today = todayISO();
  const first = buildCompareAccount(pair[0], profile, rates, today);
  const second = buildCompareAccount(pair[1], profile, rates, today);
  const firstWins = compareRank(first, second) >= 0;
  const winner = firstWins ? first : second;
  const runnerUp = firstWins ? second : first;

  return {
    accounts: [first, second],
    winner,
    runnerUp,
    margin: round1(Math.max(0, winner.score.total - runnerUp.score.total)),
    benchmarkEir: rates.benchmarkEir,
  };
}

/**
 * Best two accounts to open the page with: the highest current EIRs for this
 * profile. When no account earns anything (an empty profile), fall back to the
 * first two different institutions so the pickers still show a useful pair.
 */
export function defaultComparePair(rates: ProfileRates): [string, string] {
  const ranked = bankRegistry.accounts
    .map((account, index) => ({
      slug: account.slug,
      institutionId:
        bankRegistry.getInstitutionForAccount(account.slug)?.id ?? "",
      eir: rates.eirs.get(account.slug) ?? 0,
      index,
    }))
    .sort((a, b) => b.eir - a.eir || a.index - b.index);

  if (ranked.length === 0) return ["", ""];
  if (ranked.length === 1) return [ranked[0].slug, ranked[0].slug];

  const hasPositiveRate = ranked.some((entry) => entry.eir > 0);
  if (!hasPositiveRate) {
    const first = ranked[0];
    const differentInstitution = ranked.find(
      (entry) =>
        entry.slug !== first.slug &&
        entry.institutionId !== first.institutionId,
    );
    return [first.slug, (differentInstitution ?? ranked[1]).slug];
  }

  return [ranked[0].slug, ranked[1].slug];
}

/** Use valid `?a=` / `?b=` params when present, otherwise pick a sensible pair. */
export function resolveComparePair(
  params: Pick<URLSearchParams, "get">,
  rates: ProfileRates,
): [string, string] {
  const a = params.get("a");
  const b = params.get("b");
  if (
    a &&
    b &&
    a !== b &&
    rates.eirs.has(a) &&
    rates.eirs.has(b)
  ) {
    return [a, b];
  }
  return defaultComparePair(rates);
}

/** Short label for a total score, used as a chip on the score card. */
export function scoreLabel(total: number): string {
  if (total >= 80) return "Excellent";
  if (total >= 65) return "Strong";
  if (total >= 50) return "Fair";
  return "Limited";
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-SG", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

/** Format an ISO effective date; pass placeholders like "Coming soon" through. */
export function formatCompareDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  return DATE_FORMATTER.format(parseISODate(isoDate));
}
