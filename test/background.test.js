import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

let importCounter = 0;

function createChromeMock({ autoRedirectEnabled = false, activeTab = null } = {}) {
  const updates = [];
  const listeners = {
    onUpdated: null,
    onCommand: null
  };

  return {
    updates,
    chrome: {
      storage: {
        sync: {
          async get(defaults) {
            return {
              ...defaults,
              autoRedirectEnabled
            };
          }
        }
      },
      tabs: {
        onUpdated: {
          addListener(listener) {
            listeners.onUpdated = listener;
          }
        },
        async update(tabId, updateProperties) {
          updates.push({ tabId, updateProperties });
          return {};
        },
        async query() {
          return activeTab ? [activeTab] : [];
        }
      },
      commands: {
        onCommand: {
          addListener(listener) {
            listeners.onCommand = listener;
          }
        }
      },
      __listeners: listeners
    }
  };
}

async function loadBackground(chromeMock) {
  globalThis.chrome = chromeMock;
  importCounter += 1;
  await import(`../src/background.js?test=${importCounter}`);
}

beforeEach(() => {
  delete globalThis.chrome;
});

afterEach(() => {
  delete globalThis.chrome;
});

describe("background auto redirect", () => {
  it("redirects repository root pages when the popup switch is enabled", async () => {
    const { chrome, updates } = createChromeMock({ autoRedirectEnabled: true });
    await loadBackground(chrome);

    await chrome.__listeners.onUpdated(7, {
      url: "https://github.com/openai/codex"
    }, {});

    assert.deepEqual(updates, [
      {
        tabId: 7,
        updateProperties: {
          url: "https://zread.ai/openai/codex"
        }
      }
    ]);
  });

  it("does nothing when the popup switch is disabled", async () => {
    const { chrome, updates } = createChromeMock({ autoRedirectEnabled: false });
    await loadBackground(chrome);

    await chrome.__listeners.onUpdated(7, {
      url: "https://github.com/openai/codex"
    }, {});

    assert.deepEqual(updates, []);
  });

  it("does not automatically redirect repository subpages", async () => {
    const { chrome, updates } = createChromeMock({ autoRedirectEnabled: true });
    await loadBackground(chrome);

    await chrome.__listeners.onUpdated(7, {
      url: "https://github.com/openai/codex/issues/1"
    }, {});

    assert.deepEqual(updates, []);
  });
});

describe("background shortcut redirect", () => {
  it("redirects the active GitHub tab when the shortcut command is received", async () => {
    const { chrome, updates } = createChromeMock({
      activeTab: {
        id: 9,
        url: "https://github.com/openai/codex/tree/main?tab=readme#install"
      }
    });
    await loadBackground(chrome);

    await chrome.__listeners.onCommand("open-on-zread");

    assert.deepEqual(updates, [
      {
        tabId: 9,
        updateProperties: {
          url: "https://zread.ai/openai/codex/tree/main?tab=readme#install"
        }
      }
    ]);
  });
});
