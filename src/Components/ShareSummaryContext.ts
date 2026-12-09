import { createContext } from "react";
import type { Profile } from "@/types/profile";
import type { ShareSummary } from "@/logic/shareSummary";

/**
 * Publish the computed share result from a rate page to the profile action bar.
 *
 * The rate pages are lazy chunks that already load the bank registry; the
 * input bar is in the entry chunk. Passing the summary up through context keeps
 * the registry and rate engine out of the entry bundle.
 *
 * The publisher also carries the profile the summary was computed for, so a
 * summary from an older keystroke is never shared.
 */
export type ShareSummaryPublisher = (
  profile: Profile,
  summary: ShareSummary | undefined,
) => void;

export const ShareSummaryContext = createContext<
  ShareSummaryPublisher | undefined
>(undefined);
