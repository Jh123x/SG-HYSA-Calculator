import type { Profile } from "./profile";

/**
 * Context passed from `Layout` through the router outlet to tabbed pages.
 *
 * Kept in `types/` so the layout and its consumers share one definition
 * without importing a component module for the type.
 */
export interface LayoutContext {
  currProfile: Profile;
  setCurrProfile: (p: Profile) => void;
  pendingUrlProfile: Profile | null;
  onAcceptShared: () => void;
  onRejectShared: () => void;
}
