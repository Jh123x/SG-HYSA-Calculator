export interface InstitutionInfoInit {
  /** URL-safe institution id (e.g. "ocbc"). Unique across the registry. */
  id: string;
  /** Short display name (e.g. "OCBC"). */
  name: string;
  /** Official institution website. */
  website: string;
  /** Imported logo URL (from the bank's info/ directory). */
  logo: string;
}

/** Identity and presentation details shared by every tracked institution. */
export class InstitutionInfo {
  readonly id: string;
  readonly name: string;
  readonly website: string;
  readonly logo: string;

  constructor({ id, name, website, logo }: InstitutionInfoInit) {
    this.id = id;
    this.name = name;
    this.website = website;
    this.logo = logo;
  }
}
