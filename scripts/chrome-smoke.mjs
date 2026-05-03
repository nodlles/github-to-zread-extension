const DEVTOOLS_BASE_URL = process.env.DEVTOOLS_BASE_URL || "http://127.0.0.1:9223";
const EXPECTED_EXTENSION_NAME = "GitHub to zread.ai";
let extensionId = process.env.EXTENSION_ID || "";

async function getJson(path) {
  const response = await fetch(`${DEVTOOLS_BASE_URL}${path}`);
  if (!response.ok) {
    throw new Error(`DevTools request failed: ${response.status} ${path}`);
  }

  return response.json();
}

function connect(webSocketDebuggerUrl) {
  const socket = new WebSocket(webSocketDebuggerUrl);
  let nextId = 1;
  const pending = new Map();

  socket.addEventListener("message", (event) => {
    const message = JSON.parse(event.data);
    if (!message.id || !pending.has(message.id)) {
      return;
    }

    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);

    if (message.error) {
      reject(new Error(JSON.stringify(message.error)));
      return;
    }

    resolve(message.result);
  });

  return new Promise((resolve, reject) => {
    socket.addEventListener("open", () => {
      resolve({
        send(method, params = {}) {
          const id = nextId;
          nextId += 1;

          socket.send(JSON.stringify({ id, method, params }));

          return new Promise((sendResolve, sendReject) => {
            pending.set(id, {
              resolve: sendResolve,
              reject: sendReject
            });
          });
        },
        close() {
          socket.close();
        }
      });
    });
    socket.addEventListener("error", reject);
  });
}

async function findTarget(type, predicate = () => true) {
  const targets = await getJson("/json");
  const target = targets.find((candidate) => candidate.type === type && predicate(candidate));

  if (!target) {
    throw new Error(`No DevTools target found for type: ${type}`);
  }

  return target;
}

async function findExtensionWorker() {
  const workers = (await getJson("/json")).filter((target) => target.type === "service_worker");

  for (const target of workers) {
    const worker = await connect(target.webSocketDebuggerUrl);
    try {
      const manifestResult = await worker.send("Runtime.evaluate", {
        expression: "chrome.runtime.getManifest()",
        returnByValue: true
      });
      if (manifestResult.result?.value?.name === EXPECTED_EXTENSION_NAME) {
        extensionId = new URL(target.url).hostname;
        return { target, worker };
      }
    } catch {
      worker.close();
    }
  }

  throw new Error(`No service worker found for extension: ${EXPECTED_EXTENSION_NAME}`);
}

async function setAutoRedirect(enabled) {
  const { worker } = await findExtensionWorker();
  try {
    const setResult = await worker.send("Runtime.evaluate", {
      expression: `new Promise((resolve, reject) => chrome.storage.sync.set({ autoRedirectEnabled: ${enabled} }, () => chrome.runtime.lastError ? reject(chrome.runtime.lastError.message) : resolve(true)))`,
      awaitPromise: true
    });
    if (setResult.result?.value !== true) {
      throw new Error(`Failed to set auto redirect storage: ${JSON.stringify(setResult)}`);
    }

    const getResult = await worker.send("Runtime.evaluate", {
      expression: "new Promise((resolve) => chrome.storage.sync.get({ autoRedirectEnabled: false }, resolve))",
      awaitPromise: true,
      returnByValue: true
    });
    if (getResult.result?.value?.autoRedirectEnabled !== enabled) {
      throw new Error(`Storage did not persist auto redirect=${enabled}: ${JSON.stringify(getResult)}`);
    }
  } finally {
    worker.close();
  }
}

async function navigate(rawUrl) {
  const pageTarget = await findTarget("page");
  const page = await connect(pageTarget.webSocketDebuggerUrl);
  try {
    await page.send("Page.enable");
    await page.send("Page.navigate", { url: rawUrl });
  } finally {
    page.close();
  }
}

async function waitForPageUrl(predicate, label) {
  const deadline = Date.now() + 8000;
  let lastUrl = "";

  while (Date.now() < deadline) {
    const page = await findTarget("page");
    lastUrl = page.url;

    if (predicate(lastUrl)) {
      return lastUrl;
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`${label}; last page URL was ${lastUrl}`);
}

await setAutoRedirect(true);
await navigate("https://github.com/openai/codex");
const redirectedUrl = await waitForPageUrl(
  (url) => url.startsWith("https://zread.ai/openai/codex"),
  "Expected enabled auto redirect to navigate to zread.ai"
);
console.log(`enabled auto redirect: ${redirectedUrl}`);

await setAutoRedirect(false);
await navigate("https://github.com/octocat/Hello-World");
const nonRedirectedUrl = await waitForPageUrl(
  (url) => url.startsWith("https://github.com/octocat/Hello-World"),
  "Expected disabled auto redirect to stay on github.com"
);
await new Promise((resolve) => setTimeout(resolve, 1500));
const finalUrl = (await findTarget("page")).url;

if (finalUrl.startsWith("https://zread.ai/")) {
  throw new Error(`Disabled auto redirect still redirected: ${finalUrl}`);
}

console.log(`disabled auto redirect: ${nonRedirectedUrl}`);
