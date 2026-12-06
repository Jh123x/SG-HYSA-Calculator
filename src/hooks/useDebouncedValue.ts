import { startTransition, useEffect, useState } from "react";

/**
 * Returns `value` after it has stayed unchanged for `delay` milliseconds.
 *
 * Used for expensive visualisations (the rate chart) that do not need to
 * recompute on every single keystroke: the form stays live, the chart catches
 * up as soon as typing pauses. The first value is returned immediately so a
 * cold render never waits.
 */
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    if (Object.is(debounced, value)) return;
    const id = window.setTimeout(() => {
      // Treat the catch-up render as interruptible work so a keystroke always
      // wins over a chart repaint.
      startTransition(() => setDebounced(value));
    }, delay);
    return () => window.clearTimeout(id);
  }, [value, delay, debounced]);

  return debounced;
}
