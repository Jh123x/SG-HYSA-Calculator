import { describe, it, expect } from "vitest";
import { MAX_PROFILE_NUMBER, NewProfile, sanitizeProfile } from "./profile";

describe("sanitizeProfile", () => {
  it("returns defaults for non-objects", () => {
    for (const raw of [null, undefined, 5, "x", []]) {
      expect(sanitizeProfile(raw)).toEqual(NewProfile({}));
    }
  });

  it("keeps valid values", () => {
    const profile = NewProfile({ Savings: 50_000, Age: 30, IsNTUCMember: true });
    expect(sanitizeProfile(JSON.parse(JSON.stringify(profile)))).toEqual(profile);
  });

  it("replaces invalid fields with defaults and drops unknown keys", () => {
    const result = sanitizeProfile({
      Savings: null, // what JSON.stringify(Infinity) leaves behind
      Age: "30",
      Salary: -1,
      Spending: MAX_PROFILE_NUMBER + 1,
      Investment: Number.NaN,
      IsNTUCMember: 1,
      Insurance: 200,
      extra: "ignored",
    });
    expect(result).toEqual(NewProfile({ Insurance: 200 }));
  });
});
