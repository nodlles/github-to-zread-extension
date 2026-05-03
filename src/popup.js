const AUTO_REDIRECT_ENABLED_KEY = "autoRedirectEnabled";
const autoRedirectInput = document.querySelector("#autoRedirect");

async function loadState() {
  const values = await chrome.storage.sync.get({
    [AUTO_REDIRECT_ENABLED_KEY]: false
  });

  autoRedirectInput.checked = values[AUTO_REDIRECT_ENABLED_KEY] === true;
}

autoRedirectInput.addEventListener("change", async () => {
  await chrome.storage.sync.set({
    [AUTO_REDIRECT_ENABLED_KEY]: autoRedirectInput.checked
  });
});

await loadState();
