/**
 * Serialize the parts of a walkthrough step a screenshot can show.
 *
 * Scripts, styles and other non-visual nodes are skipped; attributes are
 * sorted, generated React/MUI ids are normalised and SVG is reduced to its
 * identity. MUI X Charts computes SVG geometry from text metrics, which differ
 * between macOS and the Linux CI runner, so the chart's HTML legend, cards and
 * tables carry the signal instead.
 *
 * This function is serialized into the browser by Playwright, so it must not
 * close over Node values.
 */
export function pageFingerprint() {
  const normalize = (value) => value.replace(/\s+/g, " ").trim();
  const normalizeId = (value) =>
    value
      .replace(/:r[0-9a-z]+:/gi, ":id:")
      .replace(/_r_[0-9a-z]+_/gi, "_r_id_")
      .replace(/«[^»]+»/g, "«id»")
      .replace(/\bmui-\d+\b/g, "mui-id");
  const skipTags = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);
  const svgAttributes = new Set([
    "class",
    "data-testid",
    "data-walkthrough",
    "aria-hidden",
    "aria-label",
    "focusable",
    "role",
  ]);

  const serializeAttributes = (element, allowed) =>
    [...element.attributes]
      .filter((attribute) => !allowed || allowed.has(attribute.name))
      // MUI sometimes adds an empty inline style during focus/blur, which is
      // not visual state. Ignore it so replay timing cannot change the hash.
      .filter(
        (attribute) =>
          !(attribute.name === "style" && attribute.value.trim() === ""),
      )
      .map((attribute) => {
        let value = normalizeId(attribute.value);
        if (attribute.name === "class") {
          value = value.split(" ").filter(Boolean).sort().join(" ");
        }
        return `${attribute.name}="${normalize(value)}"`;
      })
      .sort()
      .join(" ");

  const serialize = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return normalize(node.textContent ?? "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return "";

    const element = node;
    if (skipTags.has(element.tagName)) return "";

    if (element.tagName.toLowerCase() === "svg") {
      const attributes = serializeAttributes(element, svgAttributes);
      return `<SVG${attributes ? ` ${attributes}` : ""}></SVG>`;
    }

    const attributes = serializeAttributes(element);

    let extra = "";
    if (
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement ||
      element instanceof HTMLSelectElement
    ) {
      extra += ` value="${normalize(element.value)}"`;
      if (element instanceof HTMLInputElement) {
        extra += ` checked="${element.checked}"`;
      }
    }

    const children = [...element.childNodes].map(serialize).join("");
    return `<${element.tagName}${attributes ? ` ${attributes}` : ""}${extra}>${children}</${element.tagName}>`;
  };

  const styles = [...document.querySelectorAll("style")]
    .filter((style) => !style.hasAttribute("data-readme-screenshot"))
    .map((style) => normalize(style.textContent ?? ""))
    .filter(Boolean)
    .sort()
    .join("\n");

  return {
    title: document.title,
    body: serialize(document.body),
    styles,
  };
}
