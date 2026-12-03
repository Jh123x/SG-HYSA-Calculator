import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SCROLL_OFFSET,
  scrollInsideNearest,
  scrollToElement,
} from "./scrollToElement";

const rectAt = (top: number): DOMRect =>
  ({
    top,
    bottom: top,
    left: 0,
    right: 0,
    width: 0,
    height: 0,
    x: 0,
    y: top,
    toJSON: () => ({}),
  }) as DOMRect;

const appendTarget = (top: number, scrollMarginTop?: string) => {
  const target = document.createElement("div");
  target.getBoundingClientRect = () => rectAt(top);
  if (scrollMarginTop) target.style.scrollMarginTop = scrollMarginTop;
  document.body.appendChild(target);
  return target;
};

const appendScrollableMain = (top = 48) => {
  const main = document.createElement("main");
  main.style.overflowY = "auto";
  Object.defineProperty(main, "clientHeight", { configurable: true, value: 800 });
  Object.defineProperty(main, "scrollHeight", { configurable: true, value: 2000 });
  main.getBoundingClientRect = () => rectAt(top);
  main.scrollTo = vi.fn();
  document.body.appendChild(main);
  return main;
};

afterEach(() => {
  document.body.innerHTML = "";
  delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView;
  vi.restoreAllMocks();
});

describe("scrollToElement", () => {
  it("scrolls the app's main scroller and leaves the document alone", () => {
    const main = appendScrollableMain(48);
    const target = appendTarget(500);
    const documentScroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    scrollToElement(target);

    expect(main.scrollTo).toHaveBeenCalledTimes(1);
    expect(main.scrollTo).toHaveBeenCalledWith({
      top: 500 - 48 - SCROLL_OFFSET,
      behavior: "smooth",
    });
    expect(documentScroll).not.toHaveBeenCalled();
  });

  it("honours the target's scroll-margin-top", () => {
    const main = appendScrollableMain(0);
    const target = appendTarget(300, "24px");

    scrollToElement(target);

    expect(main.scrollTo).toHaveBeenCalledWith({
      top: 300 - 24,
      behavior: "smooth",
    });
  });

  it("lets an explicit offset win over scroll-margin-top", () => {
    const main = appendScrollableMain(0);
    const target = appendTarget(300, "24px");

    scrollToElement(target, 8);

    expect(main.scrollTo).toHaveBeenCalledWith({
      top: 300 - 8,
      behavior: "smooth",
    });
  });

  it("never calls scrollIntoView, which would also scroll the locked document", () => {
    const scrollIntoView = vi.fn();
    (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView = scrollIntoView;
    const main = appendScrollableMain();
    const target = appendTarget(400);

    scrollToElement(target);

    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(main.scrollTo).toHaveBeenCalled();
  });

  it("scrolls the document when the document itself is the scroller", () => {
    // Mobile layout: <main> grows with its content instead of scrolling.
    const main = document.createElement("main");
    document.body.appendChild(main);
    const target = appendTarget(300);
    const documentScroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    scrollToElement(target);

    expect(main.scrollTo).toBeUndefined();
    expect(documentScroll).toHaveBeenCalledWith({
      top: 300 - SCROLL_OFFSET,
      behavior: "smooth",
    });
  });
});

describe("scrollInsideNearest", () => {
  it("scrolls the nearest scrolling ancestor instead of the page", () => {
    const panel = document.createElement("div");
    panel.style.overflowY = "auto";
    Object.defineProperty(panel, "clientHeight", { configurable: true, value: 400 });
    Object.defineProperty(panel, "scrollHeight", { configurable: true, value: 1200 });
    panel.scrollTop = 100;
    panel.getBoundingClientRect = () => rectAt(50);
    panel.scrollTo = vi.fn();

    const target = document.createElement("div");
    target.getBoundingClientRect = () => rectAt(250);
    panel.appendChild(target);
    document.body.appendChild(panel);
    const documentScroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    scrollInsideNearest(target, 0);

    expect(panel.scrollTo).toHaveBeenCalledWith({
      top: 300,
      behavior: "smooth",
    });
    expect(documentScroll).not.toHaveBeenCalled();
  });

  it("falls back to the page scroller when no ancestor scrolls", () => {
    const target = appendTarget(300);
    const documentScroll = vi.spyOn(window, "scrollTo").mockImplementation(() => {});

    scrollInsideNearest(target);

    expect(documentScroll).toHaveBeenCalledWith({
      top: 300 - SCROLL_OFFSET,
      behavior: "smooth",
    });
  });
});
