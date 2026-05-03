import { toZreadUrl } from "./navigation.js";

const AUTO_REDIRECT_ENABLED_KEY = "autoRedirectEnabled";

async function isAutoRedirectEnabled() {
  const values = await chrome.storage.sync.get({
    [AUTO_REDIRECT_ENABLED_KEY]: false
  });

  return values[AUTO_REDIRECT_ENABLED_KEY] === true;
}

async function redirectTab(tabId, rawUrl, options = {}) {
  const targetUrl = toZreadUrl(rawUrl, options);

  if (!targetUrl || targetUrl === rawUrl) {
    return false;
  }

  await chrome.tabs.update(tabId, { url: targetUrl });
  return true;
}

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  const rawUrl = changeInfo.url || tab.url;

  if (!rawUrl || !(await isAutoRedirectEnabled())) {
    return;
  }

  await redirectTab(tabId, rawUrl, { rootOnly: true });
});

chrome.commands.onCommand.addListener(async (command) => {
  if (command !== "open-on-zread") {
    return;
  }

  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  if (!tab?.id || !tab.url) {
    return;
  }

  await redirectTab(tab.id, tab.url);
});
