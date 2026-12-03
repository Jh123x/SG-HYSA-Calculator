import type { InterestFn } from "../../types/interest";

export interface RateSnapshotInit {
  /** ISO date the rate takes effect (YYYY-MM-DD). */
  effectiveDate: string;
  /** Interest calculation for this snapshot. */
  interestFn: InterestFn;
  /** Human-readable summary of the change from the previous snapshot. */
  changeSummary: string;
  /** Optional link to the official rate announcement or changelog. */
  sourceUrl?: string;
}

/**
 * One dated interest-rate snapshot for an account.
 *
 * Snapshots are the historical record of an account's pricing. The registry
 * and shared history helpers derive the "current" rate by walking them
 * backwards, so the array an account exposes must stay oldest-first.
 */
export class RateSnapshot {
  readonly effectiveDate: string;
  readonly interestFn: InterestFn;
  readonly changeSummary: string;
  readonly sourceUrl?: string;

  constructor({
    effectiveDate,
    interestFn,
    changeSummary,
    sourceUrl,
  }: RateSnapshotInit) {
    this.effectiveDate = effectiveDate;
    this.interestFn = interestFn;
    this.changeSummary = changeSummary;
    this.sourceUrl = sourceUrl;
  }
}
