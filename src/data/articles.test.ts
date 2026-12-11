import { describe, expect, it } from "vitest";
import { parseISODate } from "@/logic/dates";
import { ARTICLES, type Article } from "./articles";

const RATE_WATCH_ARTICLES = ARTICLES.filter(
  (article) => article.category === "rate-watch",
);

/** Comparison articles use their own model and are covered by their own tests. */
const NON_COMPARISON_ARTICLES = ARTICLES.filter(
  (article) => article.category !== "comparison",
);

/** A percentage is the article's claim that a rate applies. */
const RATE_PATTERN = /\b\d+(?:\.\d+)?\s*%/;

const DATE_PATTERN =
  /\b(?:19|20)\d{2}-\d{2}-\d{2}\b|\b(?:19|20)\d{2}\b|\b(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s+(?:19|20)\d{2}\b/;

/**
 * Illustrative examples are explicitly framed as hypothetical. A real rate
 * claim (for example, "the account pays 2.5%") must carry its own date.
 */
const ILLUSTRATIVE_PATTERN =
  /\billustrat(?:ion|ive)|\bexample\b|\bhypothetical|\bestimate\b|\bassum(?:e|es|ed|ing)\b/i;

interface TextUnit {
  block: string;
  text: string;
}

function textUnits(article: Article): TextUnit[] {
  const units: TextUnit[] = [];
  const add = (block: string, text: string) => {
    if (text.trim()) units.push({ block, text });
  };

  article.blocks.forEach((block, index) => {
    const id = `block ${index}`;
    switch (block.kind) {
      case "p":
      case "h2":
      case "h3":
        add(id, block.text);
        break;
      case "callout":
        add(id, `${block.title} ${block.text}`);
        break;
      case "ul":
      case "ol":
        block.items.forEach((item, itemIndex) =>
          add(`${id} item ${itemIndex}`, item),
        );
        break;
      case "table":
        add(`${id} caption`, [block.caption ?? "", ...block.headers].join(" "));
        block.rows.forEach((row, rowIndex) =>
          add(`${id} row ${rowIndex}`, row.join(" ")),
        );
        break;
      case "accountRates":
      case "rateChanges":
      case "comparisonRates":
      case "accountLinks":
      case "cta":
        // These blocks render registry-derived rates with their own dates.
        break;
    }
  });

  article.faq?.forEach((entry, index) => {
    add(`faq ${index}`, `${entry.question} ${entry.answer}`);
  });

  return units;
}

function undatedRateStatements(article: Article): string[] {
  return textUnits(article)
    .filter(({ text }) => RATE_PATTERN.test(text))
    .filter(({ text }) => !DATE_PATTERN.test(text))
    .filter(({ text }) => !ILLUSTRATIVE_PATTERN.test(text))
    .map(({ block, text }) => `${article.slug} ${block}: ${text}`);
}

describe("rate-watch article model", () => {
  it("has at least one rate-watch article to enforce", () => {
    expect(RATE_WATCH_ARTICLES.length).toBeGreaterThan(0);
  });

  for (const article of RATE_WATCH_ARTICLES) {
    it(`${article.slug} carries sources, an effective date and a reference profile`, () => {
      expect(article.sources?.length ?? 0).toBeGreaterThan(0);

      for (const source of article.sources ?? []) {
        expect(source.label.trim().length).toBeGreaterThan(0);
        const url = new URL(source.url);
        expect(["http:", "https:"]).toContain(url.protocol);
      }

      expect(article.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(() => parseISODate(article.effectiveDate!)).not.toThrow();
      expect(article.referenceProfile?.trim().length ?? 0).toBeGreaterThan(0);
    });
  }
});

describe("article rate statements", () => {
  for (const article of NON_COMPARISON_ARTICLES) {
    it(`${article.slug} states every rate next to a date`, () => {
      expect(undatedRateStatements(article)).toEqual([]);
    });
  }
});
