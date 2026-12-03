/** Gap kept between an in-page anchor and the top of the scroll container. */
export const SCROLL_OFFSET = 16;

/**
 * The element the app actually scrolls on the current layout.
 *
 * Desktop locks the document and scrolls `<main>`; on mobile `<main>` grows
 * with its content and the document itself scrolls.
 */
const getPageScroller = (): HTMLElement | null => {
  const main = document.querySelector<HTMLElement>("main");
  if (!main) return null;
  const { overflowY } = window.getComputedStyle(main);
  if (overflowY !== "auto" && overflowY !== "scroll") return null;
  return main.scrollHeight > main.clientHeight + 1 ? main : null;
};

/** Honour the target's `scroll-margin-top`, like `scrollIntoView` would. */
const resolveOffset = (element: HTMLElement, offset?: number): number => {
  if (offset !== undefined) return offset;
  const margin = Number.parseFloat(
    window.getComputedStyle(element).scrollMarginTop,
  );
  return Number.isFinite(margin) && margin > 0 ? margin : SCROLL_OFFSET;
};

/**
 * Scroll an element into view inside the app's scroll container.
 *
 * Prefer this over `element.scrollIntoView()`: that walks *every* scrollable
 * ancestor, including the document. The desktop layout locks the document with
 * `body { overflow: hidden }`, and third-party ad slots pad `<body>` so their
 * fixed anchors do not cover content — which leaves the document a few pixels
 * of scrollable overflow. WebKit happily scrolls that locked document as part
 * of `scrollIntoView()`, the user cannot scroll it back, and the header stays
 * clipped off-screen. Scrolling the app's own container keeps the document at
 * the top, so the header always comes back.
 */
export const scrollToElement = (
  element: HTMLElement,
  offset?: number,
): void => {
  const gap = resolveOffset(element, offset);
  const scroller = getPageScroller();
  const containerTop = scroller ? scroller.getBoundingClientRect().top : 0;
  const delta = element.getBoundingClientRect().top - containerTop - gap;

  if (scroller) {
    scroller.scrollTo({ top: scroller.scrollTop + delta, behavior: "smooth" });
    return;
  }

  window.scrollTo({ top: window.scrollY + delta, behavior: "smooth" });
};

/**
 * Scroll `element` to the top of its nearest scrolling ancestor.
 *
 * Pagination controls sit inside the calculator's independently scrolling
 * result panel, so scrolling `<main>` (what {@link scrollToElement} does)
 * would miss the panel. When no ancestor scrolls — the mobile layout — this
 * falls back to the page scroller.
 */
export const scrollInsideNearest = (
  element: HTMLElement,
  offset = SCROLL_OFFSET,
): void => {
  let parent = element.parentElement;
  while (parent && parent !== document.body) {
    const { overflowY } = window.getComputedStyle(parent);
    const scrolls =
      (overflowY === "auto" || overflowY === "scroll") &&
      parent.scrollHeight > parent.clientHeight + 1;

    if (scrolls) {
      const top = Math.max(
        0,
        parent.scrollTop +
          element.getBoundingClientRect().top -
          parent.getBoundingClientRect().top -
          offset,
      );
      if (typeof parent.scrollTo === "function") {
        parent.scrollTo({ top, behavior: "smooth" });
      } else {
        parent.scrollTop = top;
      }
      return;
    }
    parent = parent.parentElement;
  }

  scrollToElement(element, offset);
};
