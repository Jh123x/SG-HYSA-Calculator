export interface AccountInfoInit {
  /** Internal URL-safe slug (e.g. "ocbc-360-account"). Unique across the registry. */
  slug: string;
  /**
   * Account segment used in `/bank/<bank>/<routeSegment>` (e.g. "360-account").
   * Unique within its owning institution.
   */
  routeSegment: string;
  /** Human-readable display name (e.g. "OCBC 360"). */
  name: string;
  /** Official product page or rate-notice URL. */
  url: string;
  /**
   * Optional account-specific logo.
   *
   * Defaults to the owning institution's logo. Set this when a product is
   * branded differently from its institution (e.g. POSB Savings under DBS).
   */
  logo?: string;
  /**
   * Plain-text description shown on cards and detail pages.
   *
   * Formatting conventions (rendered by `formatRemarks`):
   *   **bold**     → <b>bold</b>
   *   [text](url)  → <LocalLink href={url}>text</LocalLink>
   *   newlines     → <br/>
   */
  description: string;
}

/** Static metadata for one savings product. */
export class AccountInfo {
  readonly slug: string;
  readonly routeSegment: string;
  readonly name: string;
  readonly url: string;
  readonly logo?: string;
  readonly description: string;

  constructor({
    slug,
    routeSegment,
    name,
    url,
    logo,
    description,
  }: AccountInfoInit) {
    this.slug = slug;
    this.routeSegment = routeSegment;
    this.name = name;
    this.url = url;
    this.logo = logo;
    this.description = description;
  }
}
