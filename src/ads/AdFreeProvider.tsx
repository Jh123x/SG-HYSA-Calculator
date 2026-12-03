import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";
import {
    AD_FREE_STORAGE_KEY,
    NO_ENTITLEMENT,
    clearEntitlement as clearStoredEntitlement,
    parseEntitlement,
    readEntitlement,
    writeEntitlement,
    type AdFreeEntitlement,
} from "./entitlement";

/**
 * `loading` means the Firebase flag lookup is still in flight. Ads must not be
 * loaded in that state: a flagged supporter should never see an ad appear and
 * then disappear.
 */
export type AdFreeStatus = "loading" | "ready";

export interface AdFreeContextValue {
    /** True only when the account's ad-free flag is known to be set. */
    adFree: boolean;
    status: AdFreeStatus;
    entitlement: AdFreeEntitlement;
    /** Apply a resolved flag (Firebase listener, test, admin tool). */
    applyEntitlement: (entitlement: AdFreeEntitlement) => void;
    /** Drop the cached flag (sign-out, refund, chargeback). */
    clear: () => void;
}

export interface AdFreeProviderProps {
    children: ReactNode;
    /** Tests/previews can start from a known value. */
    initialEntitlement?: AdFreeEntitlement;
    /**
     * Resolve the signed-in user's flag. Firebase integration passes a stable
     * function here (or a module-level function):
     *
     *   const loadEntitlement = async () => {
     *     const user = await waitForFirebaseUser();
     *     if (!user) return { version: 1, adFree: false };
     *     const snap = await getDoc(doc(db, "users", user.uid));
     *     return {
     *       version: 1,
     *       adFree: snap.data()?.adFree === true,
     *       source: "firebase",
     *       uid: user.uid,
     *     };
     *   };
     *
     * While it is pending, `status` is "loading" and AdsBootstrap waits.
     * If it rejects, the cached value is kept and ads load from that.
     */
    loadEntitlement?: () => Promise<AdFreeEntitlement>;
}

const DEFAULT_CONTEXT: AdFreeContextValue = {
    adFree: false,
    status: "ready",
    entitlement: NO_ENTITLEMENT,
    applyEntitlement: () => {},
    clear: () => {},
};

const AdFreeContext = createContext<AdFreeContextValue>(DEFAULT_CONTEXT);

/**
 * Resolves whether the current account is ad-free.
 *
 * Without `loadEntitlement` it resolves immediately from the local cache (the
 * current default, since Firebase auth is not wired yet). Once Firebase lands,
 * pass `loadEntitlement`; AdsBootstrap will not touch AdSense until it settles.
 */
export function AdFreeProvider({
    children,
    initialEntitlement,
    loadEntitlement,
}: AdFreeProviderProps) {
    const [entitlement, setEntitlement] = useState<AdFreeEntitlement>(
        () => initialEntitlement ?? readEntitlement(),
    );
    const [status, setStatus] = useState<AdFreeStatus>(() =>
        initialEntitlement || !loadEntitlement ? "ready" : "loading",
    );

    // Keep tabs in sync: a donation in one tab updates the cache in the others.
    useEffect(() => {
        const onStorage = (event: StorageEvent) => {
            if (event.key !== null && event.key !== AD_FREE_STORAGE_KEY) return;
            setEntitlement(
                event.key === null
                    ? { ...NO_ENTITLEMENT }
                    : parseEntitlement(event.newValue),
            );
        };
        window.addEventListener("storage", onStorage);
        return () => window.removeEventListener("storage", onStorage);
    }, []);

    useEffect(() => {
        if (!loadEntitlement || initialEntitlement) return;

        let cancelled = false;
        setStatus("loading");

        loadEntitlement()
            .then((next) => {
                if (cancelled) return;
                setEntitlement(next);
                writeEntitlement(next);
            })
            .catch(() => {
                // Keep the cached value; ads will load from that below.
            })
            .finally(() => {
                if (!cancelled) setStatus("ready");
            });

        return () => {
            cancelled = true;
        };
    }, [loadEntitlement, initialEntitlement]);

    const applyEntitlement = useCallback((next: AdFreeEntitlement) => {
        setEntitlement(next);
        setStatus("ready");
        writeEntitlement(next);
    }, []);

    const clear = useCallback(() => {
        setEntitlement({ ...NO_ENTITLEMENT });
        setStatus("ready");
        clearStoredEntitlement();
    }, []);

    const value = useMemo<AdFreeContextValue>(
        () => ({
            adFree: entitlement.adFree,
            status,
            entitlement,
            applyEntitlement,
            clear,
        }),
        [entitlement, status, applyEntitlement, clear],
    );

    return (
        <AdFreeContext.Provider value={value}>
            {children}
        </AdFreeContext.Provider>
    );
}

export function useAdFree(): AdFreeContextValue {
    return useContext(AdFreeContext);
}
