import type { Account } from "@/banks/core/account";
import { deriveFactors } from "@/banks/core/factors";
import { bankRegistry } from "@/banks";
import { FIELDS } from "@/consts/fields";
import { formatRemarks } from "@/logic/bankFormatter";
import type { RateNode } from "@/logic/rateNodes";
import type { ResultProp } from "@/types/props";
import type { Profile } from "@/types/profile";
import type { InterestFn } from "@/types/interest";

/**
 * Per-node result cache.
 *
 * An account's interest function only reads the Profile fields reported by
 * `deriveFactors()`. Keying a cached result on just those fields means a
 * change to, say, `Age` reuses every non-age-dependent account's previous
 * ResultProp object instead of creating a new one, so memoised rate cards can
 * skip rendering entirely.
 *
 * Results are treated as immutable after they are produced. `ResultInterest`
 * is mutable in general, but no UI consumer of `ResultProp` mutates it.
 */
interface CachedResult {
  fn: InterestFn;
  factorKey: string;
  /** Display metadata, so a relabelled node is not served stale. */
  signature: string;
  prop: ResultProp;
}

const resultCache = new Map<string, CachedResult>();
const remarksCache = new WeakMap<Account, ResultProp["remarks"]>();
const pathCache = new WeakMap<Account, string>();
const factorKeysCache = new WeakMap<InterestFn, readonly (keyof Profile)[]>();

const LABEL_TO_KEY = new Map<string, keyof Profile>(
  FIELDS.map(({ label, key }) => [label, key]),
);

/** A modest ceiling keeps one-off profiles from growing the cache forever. */
const MAX_CACHE_ENTRIES = 256;

/**
 * Profile keys read by an interest function, derived from the same factor
 * probe that powers the factor chips.
 */
function factorKeysFor(interestFn: InterestFn): readonly (keyof Profile)[] {
  const cached = factorKeysCache.get(interestFn);
  if (cached) return cached;

  const keys = deriveFactors(interestFn)
    .map((label) => LABEL_TO_KEY.get(label))
    .filter((key): key is keyof Profile => key !== undefined)
    .sort();

  factorKeysCache.set(interestFn, keys);
  return keys;
}

function makeFactorKey(
  keys: readonly (keyof Profile)[],
  profile: Profile,
): string {
  let key = "";
  for (const field of keys) key += `${field}=${String(profile[field])};`;
  return key;
}

function remarksFor(account: Account): ResultProp["remarks"] {
  let remarks = remarksCache.get(account);
  if (remarks === undefined) {
    remarks = formatRemarks(account.description);
    remarksCache.set(account, remarks);
  }
  return remarks;
}

function pathFor(account: Account): string {
  const cached = pathCache.get(account);
  if (cached !== undefined) return cached;

  const path = bankRegistry.getAccountPath(account.slug) ?? "/";
  pathCache.set(account, path);
  return path;
}

/**
 * Return a display-ready result for one current/future rate node.
 *
 * The same object is returned across renders while none of the node's factor
 * values have changed, which lets `memo()` on the rate cards bail out.
 */
export function getRateResult(
  node: RateNode,
  account: Account,
  profile: Profile,
): ResultProp {
  const factorKey = makeFactorKey(factorKeysFor(node.interestFn), profile);
  const needsAge = profile.Age <= 0 && account.isAgeDependent;
  const signature = `${node.label}|${node.isFuture}|${node.effectiveDate}|${needsAge}`;
  const cached = resultCache.get(node.key);

  if (
    cached &&
    cached.fn === node.interestFn &&
    cached.factorKey === factorKey &&
    cached.signature === signature
  ) {
    return cached.prop;
  }

  const prop: ResultProp = {
    interest: node.interestFn(profile),
    url: account.url,
    remarks: remarksFor(account),
    lastUpdated: node.effectiveDate,
    slug: account.slug,
    path: pathFor(account),
    name: node.name,
    label: node.label,
    isFuture: node.isFuture,
    needsAge,
  };

  resultCache.set(node.key, {
    fn: node.interestFn,
    factorKey,
    signature,
    prop,
  });

  if (resultCache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = resultCache.keys().next().value;
    if (oldestKey !== undefined) resultCache.delete(oldestKey);
  }

  return prop;
}
