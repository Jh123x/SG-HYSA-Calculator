import type { ReactElement } from "react";
import type { ResultInterest } from "./interest_result";

export interface ResultProp {
  interest: ResultInterest;
  url: string;
  remarks: string | ReactElement;
  lastUpdated: string;
  /** Bank registry slug (needed because current/future nodes share it). */
  slug: string;
  /** Canonical `/bank/<bank>/<account>` path. */
  path: string;
  /** Base bank display name, without the current/future suffix. */
  name: string;
  /** Display label, e.g. "OCBC 360 (Current)" or "OCBC 360 (2026/12)". */
  label: string;
  /** True when this node is an announced future rate. */
  isFuture: boolean;
  /** True when the account is age-gated and the profile has no age set. */
  needsAge: boolean;
}
