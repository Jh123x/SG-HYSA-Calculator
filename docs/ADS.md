# Google Ads and the ad-free account flag

Status: **prototype + proposal**. Firebase Auth and Stripe are still deferred;
the flag lookup is wired through a single resolver prop so it can be added
without changing the ad gate.

## Behaviour

1. **Google Ads are attempted for every visitor by default.** There is no
   JavaScript on/off switch; to stop ads for everyone, remove
   `<AdsBootstrap />` from `src/index.tsx` or pause the ad unit in the AdSense
   dashboard.
2. **An account with the ad-free flag in Firebase gets no ads.** Anonymous
   visitors, and signed-in accounts without the flag, get ads.

There is no first-party creative inventory and no manual ad slot. Google
AdSense / Auto Ads decides placement; this code only decides whether the
AdSense script is allowed to load.

## Why the gate lives above the script

`index.html` must not load AdSense unconditionally. If it did, a flagged user
would see ads while Firebase Auth restores the session, and the page could not
remove them cleanly after the flag resolved.

The flow is:

```
AdFreeProvider (status: "loading")
        │
        ▼
resolve Firebase flag ──► status: "ready", adFree: true|false
        │
        ▼
AdsBootstrap ──► adFree? ──► yes: never load AdSense
        │
        └──► no: loadAdsense() after window load + idle
```

`AdsBootstrap` waits for `status === "ready"` before doing anything. A flagged
account therefore makes **zero** AdSense requests, not "ads that are hidden".

## Files

| File | Purpose |
| --- | --- |
| `src/ads/config.ts` | AdSense publisher id (no on/off switch) |
| `src/ads/entitlement.ts` | `AdFreeEntitlement` shape and localStorage cache |
| `src/ads/AdFreeProvider.tsx` | Resolves the cache/Firebase flag; exposes `useAdFree()` |
| `src/ads/AdsBootstrap.tsx` | Loads ads only when enabled, ready and not ad-free |
| `src/ads/adsense.ts` | Injects the AdSense script after load + idle |
| `src/ads/ads.test.tsx` | Cache, resolver and gate tests |

`src/index.tsx` wraps the app in `AdFreeProvider` and renders `AdsBootstrap`
above `App`.

## Disabling ads entirely

There is deliberately no on/off switch in JavaScript. If ads must stop for a
deploy, pick one:

- **Code:** remove `<AdsBootstrap />` from `src/index.tsx` (and the now-unused
  imports). This guarantees no AdSense request.
- **Dashboard:** pause the ad unit in AdSense. This is reversible without a
  deploy, but the AdSense script may still be requested.

Either way, do not add an inline AdSense `<script>` to `index.html`; that would
bypass the ad-free gate.

## Current default (Firebase not wired yet)

`src/index.tsx` renders `AdFreeProvider` without `loadEntitlement`, so it
resolves immediately from `localStorage["hysa_ad_free"]` and `status` is
already "ready". That is a testing/offline path, **not** the production
entitlement check: a real account's Firebase flag is not read until the
resolver is passed in.

## Firebase integration (deferred)

### Flag shape

Either of these is fine; pick one and keep it server-owned:

- **Firestore document** `users/{uid}`:
  ```json
  {
    "adFree": true,
    "adFreeSince": "<Firestore Timestamp>",
    "source": "donation"
  }
  ```
- **Custom claim** `adFree: true` on the Firebase Auth user.

Firestore is easier to update from a Stripe webhook and to inspect manually.
A custom claim avoids one read but is only visible after the ID token refreshes.

### Resolver

Pass a stable resolver to `AdFreeProvider`:

```tsx
import { getDoc, doc } from "firebase/firestore";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth, db } from "@/firebase";
import type { AdFreeEntitlement } from "@/ads/entitlement";

const waitForUser = (): Promise<User | null> =>
  new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });

export const loadEntitlement = async (): Promise<AdFreeEntitlement> => {
  const user = await waitForUser();
  if (!user) return { version: 1, adFree: false };

  const snap = await getDoc(doc(db, "users", user.uid));
  return {
    version: 1,
    adFree: snap.data()?.adFree === true,
    source: "firebase",
    uid: user.uid,
  };
};
```

Then:

```tsx
<AdFreeProvider loadEntitlement={loadEntitlement}>
  <AdsBootstrap />
  <App />
</AdFreeProvider>
```

Do **not** read `auth.currentUser` directly: it can be `null` before the first
`onAuthStateChanged` event, which would incorrectly show ads to a supporter.
If the lookup rejects, the provider keeps the cached value and becomes ready;
that is the deliberate fail-open path.

### Rules and trust

```js
// firestore.rules
match /users/{uid} {
  allow read: if request.auth != null && request.auth.uid == uid;
  allow write: if false; // Admin SDK / Stripe webhook only
}
```

`localStorage["hysa_ad_free"]` is a cache for the current tab, not proof. The
Firebase value always wins once it resolves. A user editing localStorage can
only hide their own ads, not unlock anything paid.

### Stripe flow (deferred)

1. User signs in with Firebase Auth on a future `/support` page.
2. A serverless function creates the Stripe Checkout Session with a
   server-side threshold; never trust an amount from the client.
3. The signature-verified webhook writes `users/{uid}.adFree = true`.
4. The site reloads (or the resolver re-runs), sees the flag, and never loads
   AdSense.
5. Refunds/chargebacks set the flag back to `false`; ads return on next load.

"Permanent" here means for the lifetime of that account. Signing out shows ads
again because the flag belongs to the account.

## Performance notes

- AdSense is still deferred until `window.load` plus an idle callback, and the
  preconnect is only added when the script is actually about to load.
- A flagged account makes no request to `pagead2.googlesyndication.com` at
  all.
- If the flag changes while ads are already loaded (for example a donation in
  another tab), the current page cannot reliably remove Auto Ads. Apply it on
  the next reload instead; the checkout redirect naturally provides one.

## Policy notes

- An ad-free option for supporters is a common AdSense publisher model, but
  review the current AdSense program policies before combining the two.
- Do not hide ads that were already served. Gate **loading**, which is what
  this implementation does.
- If AdSense is enabled for EEA/UK traffic, the usual consent/CMP requirements
  still apply.
- The privacy FAQ currently says the site uses no third-party scripts. With
  AdSense on, that answer is no longer accurate; disclose Google AdSense and
  its cookie/consent implications for non-flagged visitors before shipping.

## Testing

```bash
npx vitest run src/ads
npx tsc --noEmit
npm run build

npm start
# In devtools:
# localStorage.setItem("hysa_ad_free", '{"version":1,"adFree":true}')
# reload and confirm no pagead2 request in the network panel
```

## Open questions

1. Firestore document or custom claim for `adFree`?
2. Donation threshold, currency, one-time vs recurring.
3. Account-bound entitlement (ads return on sign-out) vs a signed token.
4. Refund/chargeback wording for a "permanent" flag.
