const AUTO_REDIRECT_ENABLED_KEY = "autoRedirectEnabled";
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

function getRepositoryRootZreadUrl() {
  if (location.hostname !== "github.com") {
    return null;
  }

  const segments = location.pathname.split("/").filter(Boolean);

  if (
    segments.length !== 2 ||
    !segments[0] ||
    !segments[1] ||
    segments[0].startsWith(".") ||
    segments[1].startsWith(".") ||
    RESERVED_OWNER_PATHS.has(segments[0].toLowerCase())
  ) {
    return null;
  }

  const targetUrl = new URL(location.href);
  targetUrl.hostname = "zread.ai";
  return targetUrl.toString();
}

chrome.storage.sync.get({ [AUTO_REDIRECT_ENABLED_KEY]: false }, (values) => {
  if (values[AUTO_REDIRECT_ENABLED_KEY] !== true) {
    return;
  }

  const targetUrl = getRepositoryRootZreadUrl();

  if (targetUrl) {
    location.replace(targetUrl);
  }
});
