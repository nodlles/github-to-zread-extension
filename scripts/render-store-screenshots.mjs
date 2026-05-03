import { mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const chromePath = process.env.CHROME_PATH || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const outputDir = "store-assets/screenshots";
const sources = [
  ["auto-redirect", "store-assets/screenshots/source/auto-redirect.html"],
  ["manual-shortcut", "store-assets/screenshots/source/manual-shortcut.html"]
];

mkdirSync(outputDir, { recursive: true });

for (const [name, source] of sources) {
  const pngPath = `${outputDir}/${name}.png`;
  const jpgPath = `${outputDir}/${name}.jpg`;
  const sourceUrl = `file://${resolve(source)}`;
  const chromeResult = spawnSync(
    chromePath,
    [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--window-size=1280,800",
      `--screenshot=${resolve(pngPath)}`,
      sourceUrl
    ],
    { stdio: "inherit" }
  );

  if (chromeResult.status !== 0) {
    process.exit(chromeResult.status || 1);
  }

  const sipsResult = spawnSync(
    "sips",
    ["-s", "format", "jpeg", pngPath, "--out", jpgPath],
    { stdio: "inherit" }
  );

  if (sipsResult.status !== 0) {
    process.exit(sipsResult.status || 1);
  }
}

console.log(`Rendered ${sources.length} screenshots in ${outputDir}/`);
