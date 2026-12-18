// @vitest-environment node
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  classifyCommit,
  formatGitHubOutput,
  highestBump,
  nextVersion,
  parseRepoSlug,
  parseVersion,
  releaseLevelForType,
  escapeReleaseText,
  renderReleaseNotes,
} from "./next-version.mjs";

const scriptPath = fileURLToPath(
  new URL("./next-version.mjs", import.meta.url),
);

describe("releaseLevelForType", () => {
  const cases = [
    { type: "feat", expected: "minor" },
    { type: "fix", expected: "patch" },
    { type: "perf", expected: "patch" },
    { type: "refactor", expected: "patch" },
    { type: "revert", expected: "patch" },
    { type: "docs", expected: "none" },
    { type: "test", expected: "none" },
    { type: "chore", expected: "none" },
    { type: "ci", expected: "none" },
    { type: "build", expected: "none" },
    { type: "style", expected: "none" },
    { type: "wip", expected: "patch" },
    { type: "feat", breaking: true, expected: "major" },
    { type: "docs", breaking: true, expected: "major" },
  ];

  for (const testCase of cases) {
    it(`${testCase.type}${testCase.breaking ? " breaking" : ""} -> ${testCase.expected}`, () => {
      expect(releaseLevelForType(testCase.type, testCase.breaking)).toEqual(
        testCase.expected,
      );
    });
  }
});

describe("classifyCommit", () => {
  const cases = [
    {
      caseName: "plain feat",
      commit: { subject: "feat: add CIMB FastSaver account" },
      expected: {
        type: "feat",
        scope: null,
        description: "add CIMB FastSaver account",
        breaking: false,
        merge: false,
        level: "minor",
      },
    },
    {
      caseName: "scoped fix",
      commit: { subject: "fix(ocbc): correct Dec 2026 tier split" },
      expected: {
        type: "fix",
        scope: "ocbc",
        description: "correct Dec 2026 tier split",
        level: "patch",
      },
    },
    {
      caseName: "breaking bang",
      commit: { subject: "feat(api)!: drop v1 endpoints" },
      expected: {
        type: "feat",
        scope: "api",
        breaking: true,
        level: "major",
      },
    },
    {
      caseName: "breaking footer",
      commit: {
        subject: "refactor: reshape the registry",
        body: "Mostly mechanical.\n\nBREAKING CHANGE: account slugs moved",
      },
      expected: { type: "refactor", breaking: true, level: "major" },
    },
    {
      caseName: "hyphenated breaking footer",
      commit: {
        subject: "chore: drop node 18",
        body: "BREAKING-CHANGE: node 18 is unsupported",
      },
      expected: { type: "chore", breaking: true, level: "major" },
    },
    {
      caseName: "merge commit is ignored",
      commit: { subject: "Merge pull request #12 from acme/feature" },
      expected: { type: "other", merge: true, level: "none" },
    },
    {
      caseName: "non-conventional commit still releases",
      commit: { subject: "Update README" },
      expected: {
        type: "other",
        description: "Update README",
        level: "patch",
      },
    },
    {
      caseName: "revert commit",
      commit: { subject: "revert: feat: add broken chart" },
      expected: { type: "revert", level: "patch" },
    },
    {
      caseName: "docs commit without release",
      commit: { subject: "docs: refresh README screenshots" },
      expected: { type: "docs", level: "none" },
    },
  ];

  for (const testCase of cases) {
    it(testCase.caseName, () => {
      const result = classifyCommit({
        sha: "0123456789abcdef0123456789abcdef01234567",
        ...testCase.commit,
      });
      expect(result).toMatchObject(testCase.expected);
    });
  }
});

describe("highestBump", () => {
  const cases = [
    { levels: [], expected: "none" },
    { levels: ["none", "none"], expected: "none" },
    { levels: ["patch"], expected: "patch" },
    { levels: ["patch", "minor", "none"], expected: "minor" },
    { levels: ["minor", "major", "patch"], expected: "major" },
  ];

  for (const testCase of cases) {
    it(`${JSON.stringify(testCase.levels)} -> ${testCase.expected}`, () => {
      expect(highestBump(testCase.levels)).toEqual(testCase.expected);
    });
  }
});

describe("version maths", () => {
  const bumpCases = [
    { current: "1.2.3", bump: "major", expected: "2.0.0" },
    { current: "1.2.3", bump: "minor", expected: "1.3.0" },
    { current: "1.2.3", bump: "patch", expected: "1.2.4" },
    { current: "1.2.3", bump: "none", expected: "1.2.3" },
    { current: "v1.2.3", bump: "patch", expected: "1.2.4" },
    { current: "0.1.0", bump: "minor", expected: "0.2.0" },
    { current: "0.1.0", bump: "major", expected: "1.0.0" },
  ];

  for (const testCase of bumpCases) {
    it(`${testCase.current} + ${testCase.bump} -> ${testCase.expected}`, () => {
      expect(nextVersion(testCase.current, testCase.bump)).toEqual(
        testCase.expected,
      );
    });
  }

  it("rejects invalid versions and bumps", () => {
    expect(() => parseVersion("1.2")).toThrow("not a semantic version");
    expect(() => nextVersion("1.2.3", "huge")).toThrow(
      "unknown bump level: huge",
    );
  });
});

describe("renderReleaseNotes", () => {
  const commits = [
    classifyCommit({
      sha: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
      subject: "feat(api)!: drop v1 endpoints",
    }),
    classifyCommit({
      sha: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
      subject: "feat: add CIMB FastSaver account",
    }),
    classifyCommit({
      sha: "cccccccccccccccccccccccccccccccccccccccc",
      subject: "fix(ocbc): correct Dec 2026 tier split",
    }),
    classifyCommit({
      sha: "dddddddddddddddddddddddddddddddddddddddd",
      subject: "docs: refresh README screenshots",
    }),
    classifyCommit({
      sha: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
      subject: "Merge pull request #12 from acme/feature",
    }),
  ];

  it("groups commits and links back to GitHub", () => {
    const notes = renderReleaseNotes({
      tag: "v2.0.0",
      previousTag: "v1.0.0",
      repo: "acme/app",
      commits,
    });

    expect(notes).toContain("## What's Changed");
    expect(notes).toContain("### Breaking Changes");
    expect(notes).toContain("**api:** drop v1 endpoints");
    expect(notes).toContain("### Features");
    expect(notes).toContain("- add CIMB FastSaver account");
    expect(notes).toContain("### Bug Fixes");
    expect(notes).toContain("**ocbc:** correct Dec 2026 tier split");
    expect(notes).toContain("### Internal Changes");
    expect(notes).toContain("refresh README screenshots");
    expect(notes).toContain(
      "https://github.com/acme/app/commit/aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    );
    expect(notes).toContain(
      "**Full Changelog**: https://github.com/acme/app/compare/v1.0.0...v2.0.0",
    );
    // Merge commits never make it into the notes.
    expect(notes).not.toContain("Merge pull request");
  });

  it("links to the commit list on the first release", () => {
    const notes = renderReleaseNotes({
      tag: "v1.0.0",
      previousTag: null,
      repo: "acme/app",
      commits,
    });
    expect(notes).toContain(
      "**Full Changelog**: https://github.com/acme/app/commits/v1.0.0",
    );
    expect(notes).not.toContain("/compare/");
  });
});

describe("parseRepoSlug", () => {
  const cases = [
    { url: "git@github.com:acme/app.git", expected: "acme/app" },
    { url: "git@github.com:acme/app", expected: "acme/app" },
    { url: "https://github.com/acme/app.git", expected: "acme/app" },
    { url: "https://github.com/acme/app/", expected: "acme/app" },
    { url: "", expected: null },
    { url: "not a remote", expected: null },
  ];

  for (const testCase of cases) {
    it(`${JSON.stringify(testCase.url)} -> ${testCase.expected}`, () => {
      expect(parseRepoSlug(testCase.url)).toEqual(testCase.expected);
    });
  }
});

describe("formatGitHubOutput", () => {
  it("writes one key=value line per output", () => {
    expect(
      formatGitHubOutput({ tag: "v1.1.0", previous_tag: "", commit_count: 3 }),
    ).toEqual("tag=v1.1.0\nprevious_tag=\ncommit_count=3\n");
  });

  it("flattens newlines so a value cannot break the output file", () => {
    expect(formatGitHubOutput({ reason: "line one\nline two" })).toEqual(
      "reason=line one line two\n",
    );
  });
});

// ---------------------------------------------------------------------------
// End-to-end checks against throwaway git repositories. These run the real
// binary with real tags/commits, which is the part most likely to drift.
// ---------------------------------------------------------------------------

const tempDirs = [];

function git(cwd, args) {
  return execFileSync(
    "git",
    ["-c", "commit.gpgsign=false", "-c", "tag.gpgsign=false", ...args],
    {
      cwd,
      encoding: "utf8",
      env: {
        ...process.env,
        GIT_AUTHOR_NAME: "Release Test",
        GIT_AUTHOR_EMAIL: "release@example.com",
        GIT_COMMITTER_NAME: "Release Test",
        GIT_COMMITTER_EMAIL: "release@example.com",
        GIT_CONFIG_NOSYSTEM: "1",
      },
    },
  );
}

function createRepo(version = "1.0.0") {
  const dir = mkdtempSync(join(tmpdir(), "release-planner-"));
  tempDirs.push(dir);
  git(dir, ["init", "-b", "main"]);
  writeFileSync(
    join(dir, "package.json"),
    `${JSON.stringify({ name: "fixture", version }, null, 2)}\n`,
  );
  return dir;
}

function commit(dir, message, body) {
  writeFileSync(join(dir, "commits.log"), `${message}\n`, { flag: "a" });
  git(dir, ["add", "."]);
  const args = ["commit", "-m", message];
  if (body) args.push("-m", body);
  git(dir, args);
}

function runPlanner(dir, args, env = {}) {
  return execFileSync(process.execPath, [scriptPath, ...args], {
    cwd: dir,
    encoding: "utf8",
    env: {
      ...process.env,
      GITHUB_REPOSITORY: "",
      GITHUB_OUTPUT: "",
      ...env,
    },
  });
}

afterEach(() => {
  while (tempDirs.length > 0) {
    rmSync(tempDirs.pop(), { recursive: true, force: true });
  }
});

describe("release planning end to end", () => {
  it("releases package.json's version when no tag exists", () => {
    const dir = createRepo("3.4.5");
    commit(dir, "feat: first feature");
    git(dir, ["tag", "unrelated-tag"]);

    const output = runPlanner(dir, [
      "--repo",
      "acme/app",
      "--notes-file",
      "notes.md",
    ]);

    expect(output).toContain("Previous tag : (none)");
    expect(output).toContain("Next version : v3.4.5");
    expect(output).toContain("Release      : yes");
    expect(readFileSync(join(dir, "notes.md"), "utf8")).toContain(
      "https://github.com/acme/app/commits/v3.4.5",
    );
  });

  it("bumps from the latest tag and reports step outputs", () => {
    const dir = createRepo();
    commit(dir, "chore: initial commit");
    git(dir, ["tag", "v1.0.0"]);
    commit(dir, "feat(ui): add savings chart");
    commit(dir, "fix: correct axis labels");
    commit(dir, "docs: describe the chart");

    const outputFile = join(dir, "github_output");
    writeFileSync(outputFile, "");
    const output = runPlanner(
      dir,
      ["--repo", "acme/app", "--notes-file", "notes.md", "--github-output"],
      { GITHUB_OUTPUT: outputFile },
    );

    const notes = readFileSync(join(dir, "notes.md"), "utf8");
    expect(notes).toContain("### Features");
    expect(notes).toContain("**ui:** add savings chart");
    expect(notes).toContain("### Bug Fixes");
    expect(notes).toContain("correct axis labels");
    expect(notes).toContain(
      "**Full Changelog**: https://github.com/acme/app/compare/v1.0.0...v1.1.0",
    );
    expect(output).toContain("Next version : v1.1.0");

    const outputs = readFileSync(outputFile, "utf8");
    expect(outputs).toContain("version=1.1.0");
    expect(outputs).toContain("tag=v1.1.0");
    expect(outputs).toContain("bump=minor");
    expect(outputs).toContain("previous_tag=v1.0.0");
    expect(outputs).toContain("should_release=true");
    expect(outputs).toContain("notes_file=notes.md");
  });

  it("skips docs-only changes but honours an explicit --bump", () => {
    const dir = createRepo();
    commit(dir, "feat: initial feature");
    git(dir, ["tag", "v1.0.0"]);
    commit(dir, "docs: tweak wording");
    commit(dir, "ci: cache npm");

    const skipped = runPlanner(dir, ["--notes-file", "notes.md"]);
    expect(skipped).toContain("Release      : no");
    expect(skipped).toContain("no releasable commits since v1.0.0");
    expect(() => readFileSync(join(dir, "notes.md"), "utf8")).toThrow();

    const forced = runPlanner(dir, ["--bump", "patch"]);
    expect(forced).toContain("Next version : v1.0.1");
    expect(forced).toContain("Release      : yes");
  });

  it("rejects a base ref that is not a semver tag", () => {
    const dir = createRepo();
    commit(dir, "feat: first feature");
    commit(dir, "fix: second fix");

    let error;
    try {
      runPlanner(dir, ["--from", "HEAD~1"]);
    } catch (caught) {
      error = caught;
    }
    expect(error).toBeDefined();
    expect(String(error.stderr)).toContain(
      "--from must be a semantic version tag",
    );
  });

  it("goes major on a breaking change and never re-releases a tag", () => {
    const dir = createRepo("2.1.0");
    commit(dir, "feat: initial feature");
    git(dir, ["tag", "v2.1.0"]);
    commit(
      dir,
      "feat!: drop the legacy profile shape",
      "BREAKING CHANGE: use ProfileV2 instead",
    );

    const major = runPlanner(dir, []);
    expect(major).toContain("Next version : v3.0.0");

    git(dir, ["tag", "v3.0.0"]);
    const rerun = runPlanner(dir, ["--notes-file", "notes.md"]);
    expect(rerun).toContain("Release      : no");
    expect(rerun).toContain("no releasable commits since v3.0.0");

    // Forcing an older base must not try to re-release a tag that already exists.
    const staleBase = runPlanner(dir, ["--from", "v2.1.0"]);
    expect(staleBase).toContain("Next version : v3.0.0");
    expect(staleBase).toContain("Release      : no");
    expect(staleBase).toContain("tag v3.0.0 already exists");
  });
});

describe("release notes escaping", () => {
  it("neutralises links, HTML and mentions in commit text", () => {
    const notes = renderReleaseNotes({
      tag: "v1.0.1",
      previousTag: "v1.0.0",
      repo: "acme/app",
      commits: [
        classifyCommit({
          sha: "e".repeat(40),
          subject:
            "fix(x](https://evil.example): table <!-- hidden --> [app](https://evil.example/app) cc @acme/everyone",
        }),
      ],
    });
    expect(notes).not.toContain("](https://evil.example");
    expect(notes).not.toContain("<!-- hidden");
    expect(notes).not.toContain("@acme");
    expect(notes).toContain("&lt;\\!-- hidden --&gt;");
  });

  it("leaves plain text untouched", () => {
    expect(escapeReleaseText("correct Dec 2026 tier split")).toBe(
      "correct Dec 2026 tier split",
    );
  });
});
