# Security review — SG HYSA Calculator

Reviewed at commit `cee396a`. All five findings below are fixed on this branch,
with regression tests where the code is testable. Testing was done against a
local `npm run build`; no requests were sent to https://hysa.jh123x.com/.

The app is a static, backend-less SPA, so there is no server-side attack
surface. No XSS sink was found: there is no `dangerouslySetInnerHTML`, and URL
input is only ever rendered as React text or validated against the registry.

| # | Finding | Severity | Status |
|---|---------|----------|--------|
| 1 | Shared link with a non-finite number permanently breaks the calculator | Medium | Fixed: `isValidProfileNumber` / `sanitizeProfile` |
| 2 | Malformed FAQ fragment crashes the FAQ page | Low | Fixed: guarded decode |
| 3 | No anti-framing headers (clickjacking) | Low | Fixed: `public/_headers` |
| 4 | Locked Vite 8.3.5 in the range of a critical dev-server advisory | Low as configured | Fixed: Vite 8.4.4 |
| 5 | Commit subjects reach the GitHub release body unescaped | Low | Fixed: `escapeReleaseText` |

## 1. Persistent denial of service through a shared profile link

`searchToProfile()` (`src/logic/profileUrl.ts:50`) accepts any value where
`Number(raw)` is not `NaN` and not negative, which includes `Infinity`.
`readInitialProfileState()` (`src/App.tsx:83`) then writes the profile to
`localStorage` without asking whenever the visitor has no saved profile.
`JSON.stringify(Infinity)` is `null`, so the stored profile becomes
`{"Savings":null,…}`. On the next load `Inputs.tsx:380` calls
`value.toString()` on `null` and the input panel throws on every tabbed page.

- **Attack:** a first-time visitor opens a share link carrying such a value.
- **Impact:** the home, history and compare pages show "Something went wrong"
  on every later visit, including via clean URLs. "Try Again" re-throws, and
  the Clear button lives inside the crashed panel, so the only recovery is
  clearing site data. Returning visitors with a saved profile get the
  "use shared profile?" dialog first and are hit only if they accept.
- **Fix:** reject non-finite values in `searchToProfile` (`Number.isFinite`,
  plus a sane upper bound), and validate the object read from `localStorage`
  in `readInitialProfileState` (wrap `JSON.parse` in `try`, coerce each field
  through `NewProfile`) so a bad stored value falls back to defaults.

## 2. FAQ page crash on a malformed fragment

`src/pages/FaqPage.tsx:244` calls `decodeURIComponent(hash.slice(1))` inside
an effect with no `try`. a fragment with a malformed percent-escape throws `URIError`, and the error boundary
replaces the whole FAQ page. Not persistent: it only affects that link.

- **Fix:** wrap the decode in `try/catch` and skip the scroll on failure.

## 3. Missing security headers

`public/_headers` sets only caching headers. There is no
`X-Frame-Options`/`frame-ancestors`, `Content-Security-Policy`,
`X-Content-Type-Options`, `Referrer-Policy` or `Permissions-Policy`.

- **Impact:** any site can frame the calculator. The practical harm is small
  because there are no accounts or state-changing server actions; the main
  risks are UI redress around the outbound bank links and having no CSP as a
  second line of defence if an XSS is ever introduced.
- **Fix:** add to the `/*` block: `X-Frame-Options: DENY`,
  `Content-Security-Policy: frame-ancestors 'none'`,
  `X-Content-Type-Options: nosniff`,
  `Referrer-Policy: strict-origin-when-cross-origin`. A full script CSP needs
  care because of the inline scripts, GTM and AdSense.

## 4. Vulnerable Vite version (dev dependency)

`npm audit` reports GHSA-p4f5-76q4-ffq7 (critical, "network-exposed
development server permits remote code execution") for Vite 8.3.0–8.3.6; the
lockfile pins 8.3.5. I could not read the advisory text from this
environment, so the description is npm's, and I did not attempt an exploit.

- **Exposure:** only the dev server is affected, not the deployed site.
  `npm start` and the capture scripts bind to localhost by default, so this
  matters when someone runs `vite --host` or forwards the port from a
  container or Codespace.
- **Fix:** `npm audit fix` (moves Vite to ≥ 8.3.7).

## 5. Release-notes injection from commit subjects

`renderReleaseNotes()` (`scripts/release/next-version.mjs`) writes each commit
description into the release Markdown verbatim, and `release.yml` publishes it
with `contents: write`. A merged commit subject can therefore add links,
`@mentions` or HTML comments to an official release.

- **Exposure:** needs a commit to land on `main`, so a maintainer must merge
  it. Squash merges with an edited title are not affected.
- **Fix:** escape Markdown/HTML metacharacters and neutralise `@` in
  `entry.description` and `entry.scope`.

## Hardening notes

- Done: `release.yml` no longer interpolates
  `${{ steps.version.outputs.reason }}` into a `run:` script; it goes through
  `env:`. It was not exploitable, since `reason` only contains
  semver-validated tags.
- Open: there is no `script-src` CSP. The inline bootstrap scripts, GTM and
  AdSense each need allow-listing first.
- Open: workflows pin actions by mutable tag (`actions/checkout@v7`,
  `actions/cache@v4`, …). Pinning to commit SHAs protects the release job's
  write token from a compromised tag.
