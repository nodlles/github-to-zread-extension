import { existsSync, mkdirSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";

const PACKAGE_NAME = "github-to-zread-extension.zip";
const DIST_DIR = "dist";
const OUTPUT_PATH = `${DIST_DIR}/${PACKAGE_NAME}`;
const RELEASE_PATHS = ["manifest.json", "src", "icons"];

for (const path of RELEASE_PATHS) {
  if (!existsSync(path)) {
    throw new Error(`Missing required release path: ${path}`);
  }
}

mkdirSync(DIST_DIR, { recursive: true });

if (existsSync(OUTPUT_PATH)) {
  rmSync(OUTPUT_PATH);
}

const result = spawnSync("zip", ["-r", OUTPUT_PATH, ...RELEASE_PATHS], {
  stdio: "inherit"
});

if (result.status !== 0) {
  process.exit(result.status || 1);
}

console.log(`Created ${OUTPUT_PATH}`);
