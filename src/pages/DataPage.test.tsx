import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { DataPage } from "./DataPage";
import {
  RATE_HISTORY_CITE_WORDING,
  RATE_HISTORY_REFERENCE_PROFILE_LABEL,
  buildRateHistoryDataset,
} from "@/data/rateHistory";
import { SITE_URL } from "@/seo/site";

beforeEach(() => {
  vi.setSystemTime(new Date("2026-12-10T12:00:00+08:00"));
});

afterEach(() => {
  vi.useRealTimers();
});

function renderPage() {
  return render(
    <MemoryRouter>
      <DataPage />
    </MemoryRouter>,
  );
}

describe("DataPage", () => {
  it("renders the citation block with the page URL, data date and wording", () => {
    const { container } = renderPage();
    const dataset = buildRateHistoryDataset();

    expect(
      screen.getByRole("heading", { level: 1, name: /rate history data/i }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 2, name: "How to cite this" }),
    ).toBeTruthy();
    expect(container.textContent).toContain(`${SITE_URL}/data`);
    expect(container.textContent).toContain(dataset.dataDate);
    expect(container.textContent).toContain(RATE_HISTORY_CITE_WORDING);
  });

  it("renders the method note, reference profile and future-snapshot exclusion", () => {
    const { container } = renderPage();
    const dataset = buildRateHistoryDataset();

    expect(
      screen.getByRole("heading", { level: 2, name: "Method" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 3, name: "What EIR means here" }),
    ).toBeTruthy();
    expect(
      screen.getByRole("heading", { level: 3, name: "Reference profile" }),
    ).toBeTruthy();

    const text = container.textContent ?? "";
    expect(text).toContain(RATE_HISTORY_REFERENCE_PROFILE_LABEL);
    expect(text).toMatch(/Future-dated snapshots are excluded/);
    expect(text).toContain(dataset.dataDate);
  });

  it("renders both shared legal notes and links to /legal", () => {
    const { container } = renderPage();
    const text = container.textContent ?? "";

    expect(text).toContain(
      "Calculated from the conditions you enter. Not financial advice.",
    );
    expect(text).toContain(
      "Not affiliated with, endorsed by or sponsored by any bank listed on this site.",
    );

    const legalLinks = screen.getAllByRole("link", {
      name: /legal and data notice/i,
    });
    expect(legalLinks.length).toBeGreaterThan(0);
    for (const link of legalLinks) {
      expect(link.getAttribute("href")).toBe("/legal");
    }
  });

  it("links the build-time CSV and JSON downloads", () => {
    renderPage();

    const csvLinks = screen.getAllByRole("link", { name: /Download CSV/i });
    const json = screen.getByRole("link", { name: /Download JSON/i });

    expect(csvLinks.length).toBeGreaterThan(0);
    for (const link of csvLinks) {
      expect(link.getAttribute("href")).toBe("/data/rate-history.csv");
      expect(link.hasAttribute("download")).toBe(true);
    }
    expect(json.getAttribute("href")).toBe("/data/rate-history.json");
    expect(json.hasAttribute("download")).toBe(true);
  });

  it("renders one attributed table row per included snapshot", () => {
    renderPage();
    const dataset = buildRateHistoryDataset();

    const table = screen.getByRole("table", {
      name: "Dated savings account rate changes",
    });
    const rows = within(table).getAllByRole("row");

    // Header + one row per snapshot.
    expect(rows).toHaveLength(dataset.rows.length + 1);
    expect(rows.length).toBeGreaterThan(1);

    const sourceLinks = within(table).getAllByRole("link", {
      name: /^Source for /i,
    });
    expect(sourceLinks).toHaveLength(dataset.rows.length);
    expect(sourceLinks[0].getAttribute("href")).toMatch(/^https:\/\//);
  });

  it("uses hyphens instead of em dashes", () => {
    const { container } = renderPage();

    expect(container.textContent).not.toContain("—");
    expect(document.title).not.toContain("—");
  });

  it("sets its own canonical URL and noindex-free metadata", () => {
    renderPage();

    expect(
      document.head
        .querySelector('link[rel="canonical"]')
        ?.getAttribute("href"),
    ).toBe(`${SITE_URL}/data`);
    expect(
      document.head
        .querySelector('meta[name="robots"]')
        ?.getAttribute("content"),
    ).toContain("index");
  });
});
