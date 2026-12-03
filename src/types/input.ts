import type {Profile} from "../types/profile";

export interface InputArg<Type> {
  label: Readonly<string>;
  tooltip: Readonly<string>;
  placeholder?: Readonly<string>;
  fn: (profile: Profile, value: Type) => Profile;
  getStateFromProfile: (profile: Profile) => Type;
}

export interface Field<Type> {
  label: string;
  onChange: (v: Type | "") => void;
  value: Type | "";
  tooltip?: string;
  placeholder?: string;
  /** Compact-row fields use narrower widths than expanded fields. */
  compact?: boolean;
}
