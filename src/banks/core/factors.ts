import type { Profile } from "../../types/profile";
import type { InterestFn } from "../../types/interest";
import { FIELDS } from "../../consts/fields";

/**
 * Auto-detect which Profile fields an account's interest function reads.
 *
 * Uses a Proxy that records every property access while feeding values that
 * maximise bonus branches (Infinity for numbers, true for booleans). This
 * ensures we capture optional criteria that only activate above certain
 * thresholds (e.g. Insurance > $150k, Spending >= $750).
 */
export function deriveFactors(interestFn: InterestFn): readonly string[] {
  const accessed = new Set<string>();

  const proxy = new Proxy({} as Profile, {
    get(_target, prop: string) {
      if (prop === "then" || typeof prop === "symbol") return undefined;
      accessed.add(prop);
      // Booleans → true, everything else → Infinity to trigger all branches
      const fieldValue = FIELDS.find((v) => v.key === prop);

      if (!fieldValue) throw new Error("invalid field");
      if (fieldValue.isBoolean) return true;
      return Infinity;
    },
  });

  try {
    interestFn(proxy);
  } catch {
    // If Infinity breaks something, we still captured the field accesses
  }

  return [...accessed]
    .map((f) => FIELDS.find((v) => v.key === f)?.label ?? "")
    .filter(Boolean)
    .sort();
}
