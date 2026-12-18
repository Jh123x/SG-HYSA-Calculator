export interface Profile {
  Savings: number;
  Age: number;
  Salary: number;
  Spending: number;
  Investment: number;
  Insurance: number;
  GiroTransactions: number;
  MonthlyAccIncrease: number;
  LoanInstallment: number;
  OneTimeLoan: number;
  IsNTUCMember: boolean;
  ReferredCustomer: boolean;
  IsShopeeVip: boolean;
  PayNowReceived: number;
  FXSpend: number;
}

/**
 * Largest value accepted for a numeric profile field from untrusted input
 * (shared links, localStorage). Far above any real balance, small enough that
 * every calculation stays finite and exactly representable.
 */
export const MAX_PROFILE_NUMBER = 1_000_000_000_000;

/** True for a finite, non-negative number no larger than the cap. */
export const isValidProfileNumber = (value: unknown): value is number =>
  typeof value === "number" &&
  Number.isFinite(value) &&
  value >= 0 &&
  value <= MAX_PROFILE_NUMBER;

export const NewProfile = ({
  Savings = 0,
  Age = 0,
  Salary = 0,
  Spending = 0,
  Investment = 0,
  Insurance = 0,
  GiroTransactions = 0,
  MonthlyAccIncrease = 0,
  LoanInstallment = 0,
  OneTimeLoan = 0,
  IsNTUCMember = false,
  ReferredCustomer = false,
  IsShopeeVip = false,
  PayNowReceived = 0,
  FXSpend = 0,
}): Profile => {
  return {
    Savings,
    Age,
    Salary,
    Spending,
    Investment,
    Insurance,
    GiroTransactions,
    MonthlyAccIncrease,
    LoanInstallment,
    IsNTUCMember,
    OneTimeLoan,
    ReferredCustomer,
    IsShopeeVip,
    PayNowReceived,
    FXSpend,
  };
};


/**
 * Build a Profile from untrusted data (a stored JSON blob or a shared link).
 *
 * Every field is checked against the type of its default: numbers must be
 * finite, non-negative and within MAX_PROFILE_NUMBER, booleans must be real
 * booleans. Anything else falls back to the default, so a corrupt or hostile
 * value can never reach the inputs or the interest functions.
 */
export const sanitizeProfile = (raw: unknown): Profile => {
  const profile = NewProfile({});
  if (raw === null || typeof raw !== "object") return profile;

  const source = raw as Record<string, unknown>;
  const target = profile as unknown as Record<string, unknown>;
  for (const field of Object.keys(profile)) {
    const value = source[field];
    if (typeof target[field] === "boolean") {
      if (typeof value === "boolean") target[field] = value;
    } else if (isValidProfileNumber(value)) {
      target[field] = value;
    }
  }
  return profile;
};
