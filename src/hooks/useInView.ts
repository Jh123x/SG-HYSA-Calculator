import { useEffect, useRef, useState } from "react";

interface UseInViewOptions {
  rootMargin?: string;
  threshold?: number | number[];
}

/**
 * Returns a ref and whether the element has ever been on screen.
 *
 * Used to keep below-the-fold charts and rate cards out of the first render
 * on phones. Content loads as soon as it approaches the viewport and stays
 * mounted afterwards. When IntersectionObserver is unavailable (jsdom,
 * legacy browsers) the content is treated as visible immediately.
 */
export function useInView<T extends Element>({
  rootMargin = "0px",
  threshold = 0,
}: UseInViewOptions = {}) {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [rootMargin, threshold]);

  return [ref, inView] as const;
}
