# GitHub to zread.ai

A Chrome/Edge Manifest V3 extension that opens GitHub repositories on zread.ai.

## Behavior

- The popup switch controls automatic redirects.
- Automatic redirects are off by default.
- When enabled, GitHub repository root pages such as `https://github.com/openai/codex` redirect to `https://zread.ai/openai/codex`.
- GitHub subpages such as issues, pulls, and files are not redirected automatically.
- Press `Alt+Shift+Z` on a GitHub repository page to manually open the same path on zread.ai.

## Install Locally

1. Open `chrome://extensions` or `edge://extensions`.
2. Enable Developer mode.
3. Choose "Load unpacked".
4. Select this `github-to-zread-extension` directory.

## Development

Run the URL conversion tests:

```bash
npm test
```

Generate icons and a store-ready zip:

```bash
npm run icons
npm run package
```

The release archive is written to `dist/github-to-zread-extension.zip`.

Run the browser smoke test against an already-started Chromium-compatible browser
with remote debugging enabled:

```bash
DEVTOOLS_BASE_URL=http://127.0.0.1:9226 npm run smoke:chrome
```
