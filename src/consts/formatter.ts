/**
 * Format a chart axis value as an ISO calendar date.
 *
 * MUI time axes can pass a Date or a numeric timestamp to the formatter, so
 * normalise both rather than assuming a Date instance.
 */
export const dateFormatter = (value: Date | number | string) => {
  const date = value instanceof Date ? value : new Date(value);
  return date.toLocaleDateString("en-CA");
};
