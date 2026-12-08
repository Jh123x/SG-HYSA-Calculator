# Releasing

Releases are created by the [`Release` workflow](../.github/workflows/release.yml)
after **Node CI passes on `main`**. There is no manual version file to edit: the
next version is derived from
[Conventional Commits](https://www.conventionalcommits.org/) since the last
`vX.Y.Z` tag, and the release notes are generated from the same commits.

```
merge a conventional commit to main
  → Node CI (tsc, docs, tests, build, screenshots, walkthrough) passes
    → Release workflow checks out the tested commit
      → node scripts/release/next-version.mjs
        → vX.Y.Z tag + GitHub Release with grouped notes
```

`workflow_run` reuses the CI verdict for that exact commit, so a red build never
gets a tag and the build/test matrix is not run twice.

## Which bump does a commit get?

The highest bump in the range wins. A range with a `feat` and four `fix` commits
is a minor release; a single `!` makes it major.

| Commit                                                        | Bump  | Release notes section  |
| ------------------------------------------------------------- | ----- | ---------------------- |
| `feat: ...`                                                   | minor | Features               |
| `fix: ...`                                                    | patch | Bug Fixes              |
| `perf: ...`                                                   | patch | Performance Improvements |
| `refactor: ...`                                               | patch | Refactors              |
| `revert: ...`                                                 | patch | Reverts                |
| `docs:` / `test:` / `chore:` / `ci:` / `build:` / `style:`    | none  | Internal Changes       |
| Any other type (e.g. `deps: ...`, `wip: ...`)                 | patch | Other Changes          |
| `feat!: ...`, `fix(ui)!: ...`, or a `BREAKING CHANGE:` footer | major | Breaking Changes       |

Rules of thumb for this app:

- **minor** — a new bank/account, a new page or a new user-facing capability
  (rate comparison, optimizer, walkthrough).
- **patch** — a rate correction, copy/layout/accessibility fix, performance
  work, or a refactor with no user-visible behaviour change.
- **major** — a breaking change for anyone relying on the site contract:
  removed or renamed public routes (e.g. `/bank/<slug>` redirects), changed
  URL/query format, changed `localStorage` shape, or a schema/structured-data
  change that invalidates existing links.
- **no release** — docs, tests, CI and dependency chores. They are still listed
  under "Internal Changes" in the next release, but on their own they do not
  bump the version.

`refactor` gets a patch because the shipped code changed even when behaviour is
meant to be identical: it should still reach users instead of waiting for the
next `feat`. Unknown commit types are also treated as patch for the same reason
— a change that cannot be classified should not be silently dropped.

### 0.x and prerelease tags

`0.x` releases use the same mapping as everything else: a `feat` bumps the minor
version (`0.1.0` → `0.2.0`) and a breaking change promotes the project to
`1.0.0`. Conventional Commits does not special-case pre-1.0 versions, so the
bump stays predictable whatever the baseline is.

Only stable `vX.Y.Z` tags are considered when picking the previous release; a
tag with a prerelease suffix (`v1.0.0-rc.1`) is ignored.

### Breaking changes

Mark a breaking change in the commit header:

```text
feat!: drop the legacy ?profile= query format
```

or with a footer (useful when the header cannot carry `!`, e.g. release tooling
reads it as one commit):

```text
refactor: unify account slugs

BREAKING CHANGE: /bank/<account-slug> no longer resolves.
```

## First release and bootstrap

The repository's first release has no previous tag to diff against. Rather than
replaying the whole history as one large version jump, the planner adopts
`package.json`'s version (`1.0.0`) as the first release. Every later run uses the
latest reachable `vX.Y.Z` tag as the base.

Tags created elsewhere (for example a manually created `v0.1.0`) count as the
previous release, so the first automated release builds on them instead of
starting from `package.json`.

To start a fresh release train at a different version, either update
`package.json` before the first run, or run the workflow manually with an
explicit bump (see below).

## Running a release manually

**Actions → Release → Run workflow** lets you pick the branch and:

| Input     | Meaning                                                             |
| --------- | ------------------------------------------------------------------- |
| `bump`    | `auto` (default), or force `major` / `minor` / `patch`.             |
| `dry_run` | Compute the version and print the notes without creating anything.  |

A forced bump still uses the commit list for the notes, but ignores its implied
level — handy for releasing a docs-only change, or when a merge lost its `feat`
prefix.

Preview locally, without touching GitHub:

```bash
node scripts/release/next-version.mjs --repo Jh123x/SG-HYSA-Calculator
node scripts/release/next-version.mjs --bump minor
node scripts/release/next-version.mjs --from v1.0.0 --to HEAD
```

## What the workflow writes

- A lightweight `vX.Y.Z` tag at the commit Node CI verified. Publishing the
  release creates the tag in the same API call as the release, so a half-failed
  run does not leave an orphan tag.
- A GitHub Release titled `vX.Y.Z` with notes grouped into Breaking Changes,
  Features, Bug Fixes, Performance Improvements, Refactors, Reverts, Other
  Changes and Internal Changes, plus a `Full Changelog` compare link.

`package.json` is deliberately not rewritten: tags are the source of truth, and
pushing a version commit to `main` would either need branch-protection bypasses
or trigger another full CI run. The app is deployed from `main`, not from npm.

## Troubleshooting

- **"No release: no releasable commits since vX.Y.Z"** — only docs/test/chore/CI
  commits landed. Re-run the workflow manually with `bump: patch` if you really
  want a release.
- **"No release: tag vX.Y.Z already exists"** — that version is already tagged
  and released; the run is a no-op (this also makes re-runs safe).
- **A release has the wrong bump** — delete it and its tag with
  `gh release delete vX.Y.Z --cleanup-tag`, then re-run the workflow with the
  desired `bump`. Prefer this to releasing a follow-up patch that fixes a
  metadata mistake.
- **No release after merging** — check that Node CI passed for that commit and
  that the workflow file exists on `main` (GitHub only triggers `workflow_run`
  workflows that are on the default branch).

## Tests

The planner is covered by `scripts/release/next-version.test.mjs` (unit tests for
the bump rules plus end-to-end runs against throwaway git repositories). It runs
as part of `npm test` and again in the release workflow before any tag is
created:

```bash
npx vitest run scripts/release
```
