export interface InstitutionInfoInit {
  /** URL-safe institution id (e.g. "ocbc"). Unique across the registry. */
  id: string;
  /**
   * URL segment for `/bank/<routeSegment>`. Defaults to `id`; override only
   * when the id would collide with a legacy account URL.
   */
  routeSegment?: string;
  /** Short display name (e.g. "OCBC"). */
  name: string;
  /** Official institution website. */
  website: string;
  /** Imported logo URL (from the bank's info/ directory). */
  logo: string;
  /** Brief public description shown on the bank overview page. */
  description: string;
}

/** Identity and presentation details shared by every tracked institution. */
export class InstitutionInfo {
  readonly id: string;
  readonly routeSegment: string;
  readonly name: string;
  readonly website: string;
  readonly logo: string;
  readonly description: string;

  constructor({
    id,
    routeSegment = id,
    name,
    website,
    logo,
    description,
  }: InstitutionInfoInit) {
    this.id = id;
    this.routeSegment = routeSegment;
    this.name = name;
    this.website = website;
    this.logo = logo;
    this.description = description;
  }
}
