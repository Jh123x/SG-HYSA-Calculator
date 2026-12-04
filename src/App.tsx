import { lazy, useState, useEffect, useCallback, Suspense } from "react";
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
} from "./logic/profileUrl";
import { replaceUrl } from "@/logic/browserHistory";
import { primaryColor } from "./consts/theme";

const CurrentRatesTab = lazy(() => import("./pages/CurrentRatesTab"));
const HistoryTab = lazy(() => import("./pages/HistoryTab"));
const BankDetailPage = lazy(() => import("./pages/BankDetailPage"));
const BankRoutePage = lazy(() => import("./pages/BankRoutePage"));
const FaqPage = lazy(() => import("./pages/FaqPage"));
const HysaGuidePage = lazy(() => import("./pages/HysaGuidePage"));
const ArticlesPage = lazy(() => import("./pages/ArticlesPage"));
const ArticlePage = lazy(() => import("./pages/ArticlePage"));
const LookupPage = lazy(() => import("./pages/LookupPage"));
const TiersPage = lazy(() => import("./pages/TiersPage"));
const OptimizePage = lazy(() => import("./pages/OptimizePage"));
const WalkthroughPage = lazy(() => import("./pages/WalkthroughPage"));

const defaults = NewProfile({});

export const App = () => {
  const urlSearch = window.location.search;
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

  // Start with local profile; if no conflict, transparently load from URL
  const [currProfile, setCurrProfile] = useState<Profile>(() => {
    if (urlProfile && !hasConflict) {
      localStorage.setItem(STORE_KEY, JSON.stringify(urlProfile));
      return urlProfile;
    }
    return localProfile;
  });

  // Pending URL profile waiting for user confirmation
  const [pendingUrlProfile, setPendingUrlProfile] = useState<Profile | null>(
    hasConflict ? urlProfile : null,
  );

  const onAcceptShared = useCallback(() => {
    if (pendingUrlProfile) {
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

  // Sync profile changes to localStorage + URL
  useEffect(() => {
    localStorage.setItem(STORE_KEY, JSON.stringify(currProfile));
    const search = mergeProfileSearch(currProfile, window.location.search);
    const newUrl = `${window.location.pathname}${search}`;
    replaceUrl(newUrl);
  }, [currProfile]);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          element={
            <Layout
              currProfile={currProfile}
              setCurrProfile={setCurrProfile}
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
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
