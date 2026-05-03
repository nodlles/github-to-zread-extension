import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { parseGitHubRepositoryUrl, toZreadUrl } from "../src/navigation.js";

describe("parseGitHubRepositoryUrl", () => {
  it("recognizes GitHub repository root pages", () => {
    assert.deepEqual(
      parseGitHubRepositoryUrl("https://github.com/openai/codex"),
      {
        owner: "openai",
        repo: "codex",
        isRepositoryRoot: true,
        url: new URL("https://github.com/openai/codex")
      }
    );
  });

  it("recognizes GitHub repository subpages", () => {
    const parsed = parseGitHubRepositoryUrl("https://github.com/openai/codex/issues/1");

    assert.equal(parsed.owner, "openai");
    assert.equal(parsed.repo, "codex");
    assert.equal(parsed.isRepositoryRoot, false);
  });

  it("rejects non-GitHub URLs and non-repository GitHub pages", () => {
    assert.equal(parseGitHubRepositoryUrl("https://zread.ai/openai/codex"), null);
    assert.equal(parseGitHubRepositoryUrl("https://github.com/settings/profile"), null);
    assert.equal(parseGitHubRepositoryUrl("not a url"), null);
  });
});

describe("toZreadUrl", () => {
  it("converts a GitHub repository URL to zread.ai", () => {
    assert.equal(
      toZreadUrl("https://github.com/openai/codex"),
      "https://zread.ai/openai/codex"
    );
  });

  it("preserves path, query, and hash for manual shortcut redirects", () => {
    assert.equal(
      toZreadUrl("https://github.com/openai/codex/tree/main?tab=readme#install"),
      "https://zread.ai/openai/codex/tree/main?tab=readme#install"
    );
  });

  it("returns null for subpages when rootOnly is enabled", () => {
    assert.equal(
      toZreadUrl("https://github.com/openai/codex/issues/1", { rootOnly: true }),
      null
    );
  });
});
