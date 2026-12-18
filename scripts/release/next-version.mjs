#!/usr/bin/env node
/**
 * Work out the next semantic version and release notes for this repository.
 *
 * `release.yml` runs this after Node CI passes on `main`:
 *
 *   node scripts/release/next-version.mjs \
 *     --github-output --notes-file release-notes.md
 *
 * The version comes from Conventional Commits since the last semver tag:
 *
 *   | commit                                           | bump   |
 *   | ------------------------------------------------ | ------ |
 *   | `!` in the header, or a `BREAKING CHANGE:` footer | major  |
 *   | `feat:`                                          | minor  |
 *   | `fix:` / `perf:` / `refactor:` / `revert:`        | patch  |
 *   | `docs:` / `test:` / `chore:` / `ci:` / `build:` / `style:` | none |
 *   | anything else (merge commits are skipped)        | patch  |
 *
 * With no previous semver tag the script does not bump the whole history: it
 * releases `package.json`'s version as the first release, so the project can
 * adopt tags without replaying years of commits as one version jump.
 *
 * Run it locally to preview a release:
 *
 *   node scripts/release/next-version.mjs
 *   node scripts/release/next-version.mjs --bump minor --from v1.2.3
 */
import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

/** Bump levels ordered by precedence. */
const RELEASE_LEVELS = { none: 0, patch: 1, minor: 2, major: 3 };

/** Types that ship a fix-like change and therefore need a patch release. */
const PATCH_TYPES = new Set(["fix", "perf", "refactor", "revert"]);

/** Types that change no shipped code, so on their own they do not release. */
const NO_RELEASE_TYPES = new Set([
  "docs",
  "test",
  "chore",
  "ci",
  "build",
  "style",
]);

const SEMVER_RE = /^v?(\d+)\.(\d+)\.(\d+)$/;
const HEADER_RE = /^([a-zA-Z][a-zA-Z0-9-]*)(?:\(([^()]+)\))?(!)?: (.+)$/;
const BREAKING_FOOTER_RE = /^BREAKING[ -]CHANGE:\s*(.*)$/m;
const MERGE_RE = /^Merge\b/;

/** Release-note sections, in the order they appear in a release. */
const NOTE_SECTIONS = [
  { title: "Breaking Changes", match: (commit) => commit.breaking },
  {
    title: "Features",
    match: (commit) => !commit.breaking && commit.type === "feat",
  },
  {
    title: "Bug Fixes",
    match: (commit) => !commit.breaking && commit.type === "fix",
  },
  {
    title: "Performance Improvements",
    match: (commit) => !commit.breaking && commit.type === "perf",
  },
  {
    title: "Refactors",
    match: (commit) => !commit.breaking && commit.type === "refactor",
  },
  {
    title: "Reverts",
    match: (commit) => !commit.breaking && commit.type === "revert",
  },
  {
    title: "Other Changes",
    match: (commit) => !commit.breaking && commit.type === "other",
  },
  {
    title: "Internal Changes",
    match: (commit) => !commit.breaking && NO_RELEASE_TYPES.has(commit.type),
  },
];

/**
 * Parse a semantic version, tolerating a leading `v`.
 * Throws when the input is not a plain `X.Y.Z` version.
 */
export function parseVersion(version) {
  const match = SEMVER_RE.exec(String(version).trim());
  if (!match) {
    throw new Error(`not a semantic version: ${version}`);
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

/** Apply a bump level to a version and return the new version string. */
export function nextVersion(currentVersion, bump) {
  if (!(bump in RELEASE_LEVELS)) {
    throw new Error(`unknown bump level: ${bump}`);
  }
  const { major, minor, patch } = parseVersion(currentVersion);
  switch (bump) {
    case "major":
      return `${major + 1}.0.0`;
    case "minor":
      return `${major}.${minor + 1}.0`;
    case "patch":
      return `${major}.${minor}.${patch + 1}`;
    default:
      return `${major}.${minor}.${patch}`;
  }
}

/** Map a conventional commit type (plus its breaking flag) to a bump level. */
export function releaseLevelForType(type, breaking = false) {
  if (breaking) return "major";
  if (type === "feat") return "minor";
  if (PATCH_TYPES.has(type)) return "patch";
  if (NO_RELEASE_TYPES.has(type)) return "none";
  // Unknown types are treated as patch: a change we cannot classify should
  // still reach users instead of being silently dropped from every release.
  return "patch";
}

/**
 * Classify one commit. Returns a normalised record used for both the bump
 * decision and the release notes.
 */
export function classifyCommit(commit) {
  const subject = String(commit.subject ?? "").trim();
  const body = String(commit.body ?? "");
  const header = HEADER_RE.exec(subject);
  const merge = MERGE_RE.test(subject);
  const breaking = Boolean(header?.[3]) || BREAKING_FOOTER_RE.test(body);
  const type = header ? header[1].toLowerCase() : "other";

  return {
    sha: commit.sha,
    subject,
    type,
    scope: header?.[2]?.trim() ?? null,
    description: header ? header[4].trim() : subject,
    breaking,
    merge,
    level: merge ? "none" : releaseLevelForType(type, breaking),
  };
}

/** Highest bump level in a list of levels, `none` when empty. */
export function highestBump(levels) {
  return levels.reduce(
    (highest, level) =>
      RELEASE_LEVELS[level] > RELEASE_LEVELS[highest] ? level : highest,
    "none",
  );
}

/** Normalise `git@github.com:owner/repo.git` / HTTPS remotes to `owner/repo`. */
export function parseRepoSlug(remoteUrl) {
  const value = String(remoteUrl ?? "").trim();
  if (!value) return null;
  const ssh = /^[^@/\s]+@[^:/\s]+:([^/\s]+\/[^/\s]+?)(?:\.git)?$/.exec(value);
  if (ssh) return ssh[1];
  const https = /^https?:\/\/[^/\s]+\/([^/\s]+\/[^/\s]+?)(?:\.git)?\/?$/.exec(
    value,
  );
  return https ? https[1] : null;
}

/** Format `--github-output` values (one `key=value` line per output). */
export function formatGitHubOutput(values) {
  return (
    Object.entries(values)
      .map(
        ([key, value]) =>
          `${key}=${String(value ?? "").replace(/[\r\n]+/g, " ").trim()}`,
      )
      .join("\n") + "\n"
  );
}

/**
 * Make commit text safe to place in the release body.
 *
 * Commit subjects are written by whoever authored the commit, so they must
 * not be able to add links, images, raw HTML/comments or `@mentions` to an
 * official release. Markdown metacharacters are backslash-escaped, angle
 * brackets become entities, and a zero-width space after `@` stops GitHub
 * from resolving a mention while leaving the text readable.
 */
export function escapeReleaseText(text) {
  return String(text ?? "")
    .replace(/[\\`*_[\]()!~|#]/g, "\\$&")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/@/g, "@\u200b");
}

/** Render the GitHub release body for a set of classified commits. */
export function renderReleaseNotes({ tag, previousTag, repo, commits }) {
  const lines = [
    "<!-- Generated by scripts/release/next-version.mjs -->",
    "",
    "## What's Changed",
    "",
  ];

  const shown = commits.filter((commit) => !commit.merge);
  for (const section of NOTE_SECTIONS) {
    const entries = shown.filter(section.match);
    if (entries.length === 0) continue;
    lines.push(`### ${section.title}`, "");
    for (const entry of entries) {
      const scope = entry.scope
        ? `**${escapeReleaseText(entry.scope)}:** `
        : "";
      const shortSha = entry.sha.slice(0, 7);
      const link = repo
        ? `[${shortSha}](https://github.com/${repo}/commit/${entry.sha})`
        : shortSha;
      lines.push(
        `- ${scope}${escapeReleaseText(entry.description)} (${link})`,
      );
    }
    lines.push("");
  }

  if (shown.length === 0) {
    lines.push("No user-facing changes.", "");
  }

  if (repo) {
    lines.push(
      previousTag
        ? `**Full Changelog**: https://github.com/${repo}/compare/${previousTag}...${tag}`
        : `**Full Changelog**: https://github.com/${repo}/commits/${tag}`,
    );
  }

  return `${lines.join("\n").trimEnd()}\n`;
}

function git(repoRoot, args) {
  return execFileSync("git", args, {
    cwd: repoRoot,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function findRepoRoot() {
  return git(process.cwd(), ["rev-parse", "--show-toplevel"]).trim();
}

function refExists(repoRoot, ref) {
  try {
    git(repoRoot, ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]);
    return true;
  } catch {
    return false;
  }
}

function readPackageVersion(repoRoot) {
  const packageJson = JSON.parse(
    readFileSync(join(repoRoot, "package.json"), "utf8"),
  );
  parseVersion(packageJson.version);
  return String(packageJson.version).replace(/^v/, "");
}

/** Latest reachable semver tag, e.g. `v1.4.2`, or null when none exists. */
function latestSemverTag(repoRoot, ref) {
  const tags = git(repoRoot, ["tag", "--list", "--merged", ref])
    .split("\n")
    .map((tag) => tag.trim())
    .filter((tag) => tag && SEMVER_RE.test(tag))
    .sort((left, right) => {
      const a = parseVersion(left);
      const b = parseVersion(right);
      return a.major - b.major || a.minor - b.minor || a.patch - b.patch;
    });
  return tags.at(-1) ?? null;
}

function readCommits(repoRoot, fromTag, toRef) {
  const range = fromTag ? `${fromTag}..${toRef}` : toRef;
  const raw = git(repoRoot, [
    "log",
    "--no-merges",
    "--format=%H%x1f%s%x1f%b%x1e",
    range,
  ]);

  return raw
    .split("\x1e")
    .map((record) => record.replace(/^\r?\n/, ""))
    .filter((record) => record.trim() !== "")
    .map((record) => {
      const [sha, subject, ...body] = record.split("\x1f");
      return { sha, subject, body: body.join("\x1f") };
    });
}

function resolveRepoSlug(repoRoot) {
  const fromEnv = process.env.GITHUB_REPOSITORY;
  if (fromEnv && /^[^/]+\/[^/]+$/.test(fromEnv)) return fromEnv;
  try {
    return parseRepoSlug(git(repoRoot, ["remote", "get-url", "origin"]));
  } catch {
    return null;
  }
}

function parseArgs(argv) {
  const args = {
    bump: "auto",
    from: null,
    to: "HEAD",
    repo: null,
    notesFile: null,
    githubOutput: false,
    help: false,
  };
  const options = new Set(["--from", "--to", "--bump", "--repo", "--notes-file"]);

  for (let index = 0; index < argv.length; index += 1) {
    const raw = argv[index];
    const [flag, inlineValue] = raw.split("=", 2);
    const value = inlineValue ?? argv[index + 1];
    if (inlineValue === undefined && options.has(flag)) index += 1;

    switch (flag) {
      case "--from":
        args.from = value;
        break;
      case "--to":
        args.to = value;
        break;
      case "--bump":
        args.bump = value;
        break;
      case "--repo":
        args.repo = value;
        break;
      case "--notes-file":
        args.notesFile = value;
        break;
      case "--github-output":
        args.githubOutput = true;
        break;
      case "--help":
      case "-h":
        args.help = true;
        break;
      default:
        throw new Error(`unknown argument: ${raw}`);
    }
  }

  if (!["auto", ...Object.keys(RELEASE_LEVELS)].includes(args.bump)) {
    throw new Error(`--bump must be auto, none, patch, minor or major`);
  }
  return args;
}

const USAGE = `Usage: node scripts/release/next-version.mjs [options]

Options:
  --bump <auto|none|patch|minor|major>  override the commit-derived bump
  --from <vX.Y.Z>                       previous release tag (default: latest)
  --to <ref>                            commit to release (default: HEAD)
  --repo <owner/repo>                   repository slug for links
  --notes-file <path>                   write the release notes to <path>
  --github-output                       write step outputs to $GITHUB_OUTPUT
  --help                                show this help`;

function run(argv) {
  const args = parseArgs(argv);
  if (args.help) {
    console.log(USAGE);
    return 0;
  }

  const repoRoot = findRepoRoot();
  const toRef = args.to ?? "HEAD";
  if (!refExists(repoRoot, toRef)) {
    throw new Error(`unknown revision: ${toRef}`);
  }

  let previousTag = null;
  if (args.from) {
    if (!SEMVER_RE.test(args.from)) {
      throw new Error(
        `--from must be a semantic version tag (vX.Y.Z), got "${args.from}"`,
      );
    }
    if (!refExists(repoRoot, args.from)) {
      throw new Error(`unknown revision: ${args.from}`);
    }
    previousTag = args.from;
  } else {
    previousTag = latestSemverTag(repoRoot, toRef);
  }

  const firstRelease = previousTag === null;
  const currentVersion = firstRelease
    ? readPackageVersion(repoRoot)
    : previousTag.replace(/^v/, "");
  const commits = readCommits(repoRoot, previousTag, toRef).map(classifyCommit);
  const commitBump = highestBump(commits.map((commit) => commit.level));

  let bump;
  if (args.bump !== "auto") {
    bump = args.bump;
  } else if (firstRelease) {
    // Adopt the package.json version instead of replaying every commit.
    bump = "none";
  } else {
    bump = commitBump;
  }

  const version = nextVersion(currentVersion, bump);
  const tag = `v${version}`;
  const tagExists = refExists(repoRoot, `refs/tags/${tag}`);

  let shouldRelease = true;
  let reason = firstRelease
    ? `first release (no previous semver tag): ${tag}`
    : `${bump} bump (${commits.length} commit(s) since ${previousTag})`;

  if (!firstRelease && bump === "none") {
    shouldRelease = false;
    reason = `no releasable commits since ${previousTag}`;
  }
  if (shouldRelease && tagExists) {
    shouldRelease = false;
    reason = `tag ${tag} already exists`;
  }

  const repo = args.repo ?? resolveRepoSlug(repoRoot);
  const notes = shouldRelease
    ? renderReleaseNotes({ tag, previousTag, repo, commits })
    : "";

  if (shouldRelease && args.notesFile) {
    writeFileSync(args.notesFile, notes, "utf8");
  }

  const commit = git(repoRoot, ["rev-parse", "HEAD"]).trim();
  const outputs = {
    version,
    tag,
    bump,
    previous_tag: previousTag ?? "",
    first_release: String(firstRelease),
    should_release: String(shouldRelease),
    reason,
    commit,
    commit_count: String(commits.length),
    notes_file: shouldRelease && args.notesFile ? args.notesFile : "",
  };

  if (args.githubOutput) {
    const outputFile = process.env.GITHUB_OUTPUT;
    if (!outputFile) {
      throw new Error("--github-output needs $GITHUB_OUTPUT to be set");
    }
    appendFileSync(outputFile, formatGitHubOutput(outputs), "utf8");
  }

  console.log(
    [
      "Release plan",
      `  Previous tag : ${previousTag ?? "(none)"}`,
      `  Current      : ${currentVersion}`,
      `  Commit bump  : ${commitBump}`,
      `  Chosen bump  : ${bump}`,
      `  Next version : ${tag}`,
      `  Release      : ${shouldRelease ? "yes" : "no"} (${reason})`,
    ].join("\n"),
  );

  if (shouldRelease) {
    console.log(`\n${notes}`);
  }
  return 0;
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (invokedDirectly) {
  try {
    process.exitCode = run(process.argv.slice(2));
  } catch (error) {
    console.error(`release: ${error.message}`);
    process.exitCode = 1;
  }
}
