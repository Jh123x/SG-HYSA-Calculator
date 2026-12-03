import type {Profile} from "../types/profile";

export interface InputArg<Type> {
  label: Readonly<string>;
  tooltip: Readonly<string>;
  placeholder?: Readonly<string>;
  /** Keep the label lifted so the placeholder is visible before focus. */
  alwaysShowPlaceholder?: boolean;
  /** Width of the field when it appears in the compact row. */
  compactWidth?: number;
  fn: (profile: Profile, value: Type) => Profile;
  getStateFromProfile: (profile: Profile) => Type;
}

export interface Field<Type> {
  label: string;
  onChange: (v: Type | "") => void;
  value: Type | "";
  tooltip?: string;
  placeholder?: string;
  /** Keep the label lifted so the placeholder is visible before focus. */
  alwaysShowPlaceholder?: boolean;
  /** Width of the field when it appears in the compact row. */
  compactWidth?: number;
  /** Compact-row fields use narrower widths than expanded fields. */
  compact?: boolean;
}
