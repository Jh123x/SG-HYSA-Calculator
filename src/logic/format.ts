/**
 * Shared number formatting helpers.
 *
 * Display strings are defined once here so tables, cards and generated copy
 * round and group money the same way. Pure functions only.
 */

const GROUPED_INTEGER = new Intl.NumberFormat("en-SG", {
  maximumFractionDigits: 0,
});

const GROUPED_TWO_DECIMALS = new Intl.NumberFormat("en-SG", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Round to whole dollars and group thousands, e.g. `1234.5` -> `"1,235"`. */
export function formatMoney(value: number): string {
  return GROUPED_INTEGER.format(Math.round(value));
}

/** Format Singapore dollars, e.g. `1234.5` -> `"S$1,234.50"`. */
export function formatSgd(value: number, decimals: 0 | 2 = 2): string {
  const amount =
    decimals === 0
      ? GROUPED_INTEGER.format(value)
      : GROUPED_TWO_DECIMALS.format(value);
  return `S$${amount}`;
}
