# Store Listing Notes

## Name

GitHub to zread.ai

## Short Description

Open GitHub repository pages on zread.ai automatically or with a shortcut.

## Detailed Description

GitHub to zread.ai helps you open GitHub repository pages on zread.ai with less manual URL editing.

Features:

- Toggle automatic redirects from the extension popup.
- Automatically redirect GitHub repository root pages to the matching zread.ai URL when enabled.
- Keep automatic redirects off by default.
- Use `Alt+Shift+Z` to manually open the current GitHub repository page on zread.ai.
- Preserve the current path, query string, and hash during manual shortcut redirects.

The extension only acts on GitHub repository URLs. It does not collect, transmit, sell, or share user data.

## Single Purpose

Convert GitHub repository URLs to matching zread.ai URLs when the user enables automatic redirects or presses the configured shortcut.

## Permission Justification

- `storage`: Saves whether automatic redirect is enabled.
- `tabs`: Reads and updates the active tab when the shortcut command is used.
- `https://github.com/*`: Runs only on GitHub pages to detect repository URLs and perform redirects.

## Data Usage

This extension does not collect, store externally, transmit, sell, or share personal data. The only stored value is the local browser sync setting for whether automatic redirect is enabled.

## Reviewer Test Instructions

1. Install the extension.
2. Open the popup and enable Auto redirect.
3. Visit `https://github.com/openai/codex`.
4. Confirm the tab redirects to `https://zread.ai/openai/codex`.
5. Disable Auto redirect.
6. Visit `https://github.com/octocat/Hello-World`.
7. Confirm the tab remains on GitHub.
8. Press `Alt+Shift+Z` on a GitHub repository page and confirm it opens the matching zread.ai URL.
