import { beforeEach, describe, expect, it } from "vitest";
import { bankRegistry } from "../banks";

const BANK_SLUGS = bankRegistry.accountSlugs;
import { FIELDS } from "../consts/fields";
import { OPTIMIZE_PRIORITIES_KEY } from "../consts/keys";
import {
  DEFAULT_ACTION_PRIORITIES,
  cloneActionPriorities,
  loadActionPriorities,
  normalizeActionPriorities,
  saveActionPriorities,
} from "./optimizePriorities";

const ACTION_FIELDS = new Set(
  FIELDS.filter((field) => field.key !== "Age").map((field) => field.key),
);

beforeEach(() => {
  localStorage.clear();
});

describe("optimize action priorities", () => {
  it("gives every account a complete, unique default list", () => {
    for (const slug of BANK_SLUGS) {
      const list = DEFAULT_ACTION_PRIORITIES[slug];
      expect(list.length).toBeGreaterThan(0);
      expect(new Set(list).size).toBe(list.length);
      expect(list).toContain("Savings");
      for (const field of list) {
        expect(ACTION_FIELDS.has(field)).toBe(true);
      }
    }
  });

  it("puts insurance and investment last for Standard Chartered by default", () => {
    const list = DEFAULT_ACTION_PRIORITIES["standard-chartered-bonus-saver"];
    expect(list.indexOf("Insurance")).toBeGreaterThan(list.indexOf("Salary"));
    expect(list.indexOf("Insurance")).toBeGreaterThan(
      list.indexOf("Spending"),
    );
    expect(list.indexOf("Investment")).toBeGreaterThan(
      list.indexOf("Spending"),
    );
  });

  it("normalizes invalid, duplicate and partial stored lists", () => {
    const normalized = normalizeActionPriorities({
      "uob-one-account": ["Salary", "Salary", "not-a-field", "Savings"],
    });

    expect(normalized["uob-one-account"][0]).toBe("Salary");
    expect(normalized["uob-one-account"][1]).toBe("Savings");
    expect(new Set(normalized["uob-one-account"]).size).toBe(
      normalized["uob-one-account"].length,
    );
    expect(normalized["uob-one-account"]).toEqual(
      expect.arrayContaining(DEFAULT_ACTION_PRIORITIES["uob-one-account"]),
    );
    expect(normalized["ocbc-360-account"]).toEqual(
      DEFAULT_ACTION_PRIORITIES["ocbc-360-account"],
    );
  });

  it("returns defaults when nothing is stored or storage is corrupt", () => {
    expect(loadActionPriorities()).toEqual(DEFAULT_ACTION_PRIORITIES);

    localStorage.setItem(OPTIMIZE_PRIORITIES_KEY, "{not json");
    expect(loadActionPriorities()).toEqual(DEFAULT_ACTION_PRIORITIES);
  });

  it("persists a custom order and reloads it", () => {
    const custom = cloneActionPriorities(DEFAULT_ACTION_PRIORITIES);
    const uob = custom["uob-one-account"];
    custom["uob-one-account"] = [uob[uob.length - 1], ...uob.slice(0, -1)];

    saveActionPriorities(custom);

    expect(loadActionPriorities()["uob-one-account"]).toEqual(
      custom["uob-one-account"],
    );
  });
});
