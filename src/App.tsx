import { lazy, useState, useEffect, useCallback, useRef, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router";
import { Box, CircularProgress } from "@mui/material";
import { Layout } from "./Layout";
import { TabbedContent } from "./Components/TabbedContent";
import { NotFoundPage } from "./pages/NotFoundPage";
import {type Profile, NewProfile } from "./types/profile";
import { STORE_KEY } from "./consts/keys";
import {
  hasProfileSearch,
  mergeProfileSearch,
  searchToProfile,
  sharedProfileToSearch,
} from "./logic/profileUrl";
import { replaceUrl } from "@/logic/browserHistory";
import { trackCalculatorEngaged } from "@/logic/analytics";
import { primaryColor } from "./consts/theme";

const CurrentRatesTab = lazy(() => import("./pages/CurrentRatesTab"));
const HistoryTab = lazy(() => import("./pages/HistoryTab"));
const BankDetailPage = lazy(() => import("./pages/BankDetailPage"));
const BankRoutePage = lazy(() => import("./pages/BankRoutePage"));
const FaqPage = lazy(() => import("./pages/FaqPage"));
const HysaGuidePage = lazy(() => import("./pages/HysaGuidePage"));
const ArticlesPage = lazy(() => import("./pages/ArticlesPage"));
const CompareIndexPage = lazy(() => import("./pages/CompareIndexPage"));
const ComparisonPage = lazy(() => import("./pages/ComparisonPage"));
const ChangelogPage = lazy(() => import("./pages/ChangelogPage"));
const ArticlePage = lazy(() => import("./pages/ArticlePage"));
const LookupPage = lazy(() => import("./pages/LookupPage"));
const TiersPage = lazy(() => import("./pages/TiersPage"));
const OptimizePage = lazy(() => import("./pages/OptimizePage"));
const WalkthroughPage = lazy(() => import("./pages/WalkthroughPage"));
const LegalPage = lazy(() => import("./pages/LegalPage"));

const defaults = NewProfile({});

/**
 * Resolve the initial profile once, before the first render.
 *
 * This used to run on every App render (including every keystroke), which
 * meant a synchronous localStorage read, JSON.parse and URL parse on the
 * input path. None of it can change after mount: the URL is only read to seed
 * state and the stored profile is only read at startup.
 */
const readInitialProfileState = (): {
  profile: Profile;
  pendingUrlProfile: Profile | null;
} => {
  // The inline script in index.html strips shared profile params from the URL
  // before GTM loads and keeps them in memory instead. Fall back to the query
  // string for tests/dev builds where that script did not run.
  const sharedProfile = window.__hysaSharedProfile;
  const urlSearch =
    sharedProfile !== undefined
      ? sharedProfileToSearch(sharedProfile)
      : window.location.search;
  const localStr = localStorage.getItem(STORE_KEY);
  const localProfile: Profile = localStr ? JSON.parse(localStr) : defaults;
  const urlProfile: Profile | null = hasProfileSearch(urlSearch)
    ? searchToProfile(urlSearch)
    : null;

  // Conflict: URL profile exists, local has real data, and they differ
  const hasConflict =
    urlProfile !== null &&
    localStr !== null &&
    JSON.stringify(localProfile) !== JSON.stringify(defaults) &&
    JSON.stringify(urlProfile) !== JSON.stringify(localProfile);

  if (urlProfile && !hasConflict) {
    localStorage.setItem(STORE_KEY, JSON.stringify(urlProfile));
    return { profile: urlProfile, pendingUrlProfile: null };
  }
  return {
    profile: localProfile,
    pendingUrlProfile: hasConflict ? urlProfile : null,
  };
};

export const App = () => {
  const [initial] = useState(readInitialProfileState);
  const [currProfile, setCurrProfile] = useState<Profile>(initial.profile);

  // Pending URL profile waiting for user confirmation
  const [pendingUrlProfile, setPendingUrlProfile] = useState<Profile | null>(
    initial.pendingUrlProfile,
  );

  // Keep the newest profile for the pagehide flush without re-subscribing.
  const latestProfile = useRef(currProfile);
  latestProfile.current = currProfile;

  // The hydrated profile must not be written back into the address bar: a
  // shared link is cleaned before GTM loads, and mirroring the values again on
  // mount would undo that. Only a user action (edit or accepting a shared
  // profile) turns URL syncing back on. A ref rather than a one-shot flag keeps
  // this correct under StrictMode's double effect invocation.
  const hasEditedProfile = useRef(false);

  // User edits (typing, clearing) are the signal that the calculator was
  // actually used and that the URL may mirror the profile again.
  const updateProfile = useCallback((next: Profile) => {
    hasEditedProfile.current = true;
    setCurrProfile(next);
    trackCalculatorEngaged();
  }, []);

  const onAcceptShared = useCallback(() => {
    if (pendingUrlProfile) {
      hasEditedProfile.current = true;
      setCurrProfile(pendingUrlProfile);
      localStorage.setItem(STORE_KEY, JSON.stringify(pendingUrlProfile));
      setPendingUrlProfile(null);
    }
  }, [pendingUrlProfile]);

  const onRejectShared = useCallback(() => {
    setPendingUrlProfile(null);
    // Clean URL params so the shared link doesn't re-trigger on refresh
    replaceUrl(window.location.pathname);
  }, []);

  // Sync profile changes to localStorage + URL.
  //
  // Debounced so a burst of keystrokes writes once instead of forcing a
  // synchronous localStorage write and history replace for every character.
  // `pagehide` flushes the latest value so a reload never loses the profile.
  useEffect(() => {
    const save = (profile: Profile) => {
      localStorage.setItem(STORE_KEY, JSON.stringify(profile));
    };
    const persist = (profile: Profile) => {
      save(profile);
      const search = mergeProfileSearch(profile, window.location.search);
      replaceUrl(`${window.location.pathname}${search}`);
    };

    // Until the user edits, keep the address bar clean: no profile values on
    // first load (shared or locally stored). `pagehide` only flushes storage.
    const timerId = hasEditedProfile.current
      ? window.setTimeout(() => persist(currProfile), 120)
      : undefined;
    // A reload must never lose the profile.
    const onPageHide = () => save(latestProfile.current);
    window.addEventListener("pagehide", onPageHide);

    return () => {
      if (timerId !== undefined) window.clearTimeout(timerId);
      window.removeEventListener("pagehide", onPageHide);
    };
  }, [currProfile]);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <Layout
              currProfile={currProfile}
              setCurrProfile={updateProfile}
              pendingUrlProfile={pendingUrlProfile}
              onAcceptShared={onAcceptShared}
              onRejectShared={onRejectShared}
            />
          }
        >
          {/* Pages with inputs + tab navigation */}
          <Route element={<TabbedContent />}>
            <Route path="/" element={
              <Suspense fallback={
                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                  <CircularProgress sx={{ color: primaryColor }} />
                </Box>
              }>
                <CurrentRatesTab profile={currProfile} />
              </Suspense>
            } />
            <Route path="/history" element={
              <Suspense fallback={
                <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                  <CircularProgress sx={{ color: primaryColor }} />
                </Box>
              }>
                <HistoryTab profile={currProfile} />
              </Suspense>
            } />
            <Route
              path="/bank/:bankId/:accountSegment"
              element={
                <Suspense fallback={
                  <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                    <CircularProgress sx={{ color: primaryColor }} />
                  </Box>
                }>
                  <BankDetailPage profile={currProfile} />
                </Suspense>
              }
            />
            <Route
              path="/bank/:bankId"
              element={
                <Suspense fallback={
                  <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                    <CircularProgress sx={{ color: primaryColor }} />
                  </Box>
                }>
                  <BankRoutePage />
                </Suspense>
              }
            />
          </Route>

          {/* Pages that don't need inputs */}
          <Route path="/faq" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <FaqPage />
            </Suspense>
          } />
          <Route path="/high-yield-savings-account-singapore" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <HysaGuidePage />
            </Suspense>
          } />
          <Route path="/changelog" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <ChangelogPage />
            </Suspense>
          } />
          <Route path="/articles" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <ArticlesPage />
            </Suspense>
          } />
          <Route path="/articles/:slug" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <ArticlePage />
            </Suspense>
          } />
          <Route path="/compare" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <CompareIndexPage />
            </Suspense>
          } />
          <Route path="/compare/:slug" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <ComparisonPage />
            </Suspense>
          } />
          <Route path="/lookup" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <LookupPage />
            </Suspense>
          } />
          <Route path="/tiers" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <TiersPage />
            </Suspense>
          } />
          <Route path="/optimize" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <OptimizePage />
            </Suspense>
          } />
          <Route path="/walkthrough" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <WalkthroughPage />
            </Suspense>
          } />
          <Route path="/legal" element={
            <Suspense fallback={
              <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "60vh" }}>
                <CircularProgress sx={{ color: primaryColor }} />
              </Box>
            }>
              <LegalPage />
            </Suspense>
          } />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
