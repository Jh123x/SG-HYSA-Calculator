import { describe, expect, it } from "vitest";
import { bankRegistry } from "@/banks";
import { deriveRateNodes } from "@/logic/rateNodes";
import { getRateResult } from "@/logic/rateResults";
import { NewProfile, type Profile } from "@/types/profile";

function currentResult(slug: string, profile: Profile) {
  const account = bankRegistry.requireAccount(slug);
  const [node] = deriveRateNodes(
    account.slug,
    account.name,
    account.history,
    "2026-12-01",
  );
  return { account, node, result: getRateResult(node, account, profile) };
}

describe("getRateResult", () => {
  it("reuses the same ResultProp while factor values are unchanged", () => {
    const profile = NewProfile({ Savings: 100_000, Age: 30, Salary: 5_000 });
    const first = currentResult("uob-one-account", profile);
    const second = currentResult("uob-one-account", profile);
    expect(second.result).toBe(first.result);
  });

  it("reuses the result when only a non-factor field changes", () => {
    const profile = NewProfile({ Savings: 100_000, Age: 30, Salary: 5_000 });
    const first = currentResult("uob-one-account", profile);
    const changed = currentResult("uob-one-account", {
      ...profile,
      // UOB One does not read Shopee VIP status.
      IsShopeeVip: true,
    });
    expect(changed.result).toBe(first.result);
  });

  it("recomputes when a factor field changes", () => {
    const profile = NewProfile({ Savings: 100_000, Age: 30, Salary: 5_000 });
    const first = currentResult("uob-one-account", profile);
    const changed = currentResult("uob-one-account", {
      ...profile,
      Savings: 200_000,
    });
    expect(changed.result).not.toBe(first.result);
    expect(changed.result.interest.toYearly()).not.toBe(
      first.result.interest.toYearly(),
    );
  });

  it("recomputes when a node is relabelled without changing its rate", () => {
    const profile = NewProfile({ Savings: 100_000, Age: 30 });
    const account = bankRegistry.requireAccount("uob-one-account");
    const [node] = deriveRateNodes(
      account.slug,
      account.name,
      account.history,
      "2026-12-01",
    );
    const first = getRateResult(node, account, profile);
    const relabelled = getRateResult(
      { ...node, label: `${node.label} (relabelled)` },
      account,
      profile,
    );
    expect(relabelled).not.toBe(first);
    expect(relabelled.label).toBe(`${node.label} (relabelled)`);
  });

  it("updates needsAge when an age-dependent account gets an age", () => {
    const account = bankRegistry.requireAccount("dbs-multiplier-account");
    expect(account.isAgeDependent).toBe(true);

    const withoutAge = currentResult("dbs-multiplier-account", NewProfile({}));
    expect(withoutAge.result.needsAge).toBe(true);

    const withAge = currentResult(
      "dbs-multiplier-account",
      NewProfile({ Age: 30 }),
    );
    expect(withAge.result.needsAge).toBe(false);
    expect(withAge.result).not.toBe(withoutAge.result);
  });
});
