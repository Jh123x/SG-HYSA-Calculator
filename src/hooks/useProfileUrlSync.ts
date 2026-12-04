import { useEffect } from "react";
import type { Profile } from "@/types/profile";
import { replaceUrl } from "@/logic/browserHistory";
import { profileToSearch } from "@/logic/profileUrl";

/**
 * Keep the address bar in sync with a page-local profile so the URL can be
 * copied/shared. `replaceUrl` avoids adding a history entry per step and keeps
 * the profile values out of analytics page views.
 */
export const useProfileUrlSync = (profile: Profile): void => {
  useEffect(() => {
    const search = profileToSearch(profile);
    replaceUrl(`${window.location.pathname}${search}`);
  }, [profile]);
};
