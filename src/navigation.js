const GITHUB_HOST = "github.com";
const ZREAD_HOST = "zread.ai";
const RESERVED_OWNER_PATHS = new Set([
  "about",
  "account",
  "apps",
  "codespaces",
  "collections",
  "contact",
  "dashboard",
  "events",
  "explore",
  "features",
  "gist",
  "github",
  "issues",
  "login",
  "marketplace",
  "new",
  "notifications",
  "orgs",
  "pricing",
  "pulls",
  "search",
  "settings",
  "sponsors",
  "topics",
  "trending"
]);

function isLikelyRepositorySegment(segment) {
  return Boolean(segment) && !segment.startsWith(".") && segment !== "-";
}

export function parseGitHubRepositoryUrl(rawUrl) {
  let url;

  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }

  if (url.hostname !== GITHUB_HOST) {
    return null;
  }

  const segments = url.pathname.split("/").filter(Boolean);
  if (
    segments.length < 2 ||
    !isLikelyRepositorySegment(segments[0]) ||
    !isLikelyRepositorySegment(segments[1]) ||
    RESERVED_OWNER_PATHS.has(segments[0].toLowerCase())
  ) {
    return null;
  }

  return {
    owner: segments[0],
    repo: segments[1],
    isRepositoryRoot: segments.length === 2,
    url
  };
}

export function toZreadUrl(rawUrl, { rootOnly = false } = {}) {
  const parsed = parseGitHubRepositoryUrl(rawUrl);

  if (!parsed || (rootOnly && !parsed.isRepositoryRoot)) {
    return null;
  }

  parsed.url.hostname = ZREAD_HOST;
  return parsed.url.toString();
}
