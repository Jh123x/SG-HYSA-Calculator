import { useEffect } from "react";
import type { Profile } from "../types/profile";
import { profileToSearch } from "../logic/profileUrl";

/**
 * Keep the address bar in sync with a page-local profile so the URL can be
 * copied/shared. Uses replaceState to avoid adding a history entry per step.
 */
export const useProfileUrlSync = (profile: Profile): void => {
  useEffect(() => {
    const search = profileToSearch(profile);
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${search}`,
    );
  }, [profile]);
};
