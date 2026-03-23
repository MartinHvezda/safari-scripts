# YouTube Hide Shorts Shelf Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a Safari userscript that hides the YouTube Shorts shelf from the YouTube feed via pure CSS injection.

**Architecture:** A single self-contained userscript that injects one `<style>` tag targeting `ytd-reel-shelf-renderer` at `document-start`. No DOM scanning, no MutationObserver — CSS persists across SPA navigation automatically.

**Tech Stack:** Vanilla JS, UserScript API (Safari/Userscripts extension), CSS custom element selector

---

## File Structure

- **Create:** `youtube/youtube-hide-shorts-shelf.user.js` — the userscript

---

### Task 1: Create the userscript

**Files:**
- Create: `youtube/youtube-hide-shorts-shelf.user.js`

> Note: This is a browser userscript — there is no unit test framework. Verification is done manually in Safari after installing the script.

- [ ] **Step 1: Create the file**

Create `youtube/youtube-hide-shorts-shelf.user.js` with the following content:

```js
// ==UserScript==
// @name         YouTube - Hide Shorts Shelf
// @namespace    martin.youtube.hide.shorts.shelf
// @version      1.0.0
// @description  Hides the Shorts shelf from the YouTube home feed
// @match        https://www.youtube.com/*
// @run-at       document-start
// @inject-into  content
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const STYLE_ID = 'martin-yt-hide-shorts-style';

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      ytd-reel-shelf-renderer {
        display: none !important;
      }
    `;

    document.documentElement.appendChild(style);
  }

  injectStyle();
})();
```

- [ ] **Step 2: Verify the file exists**

From the repo root (`/Users/martinhvezda/projects/safari-scripts`):

```bash
ls /Users/martinhvezda/projects/safari-scripts/youtube/youtube-hide-shorts-shelf.user.js
```

Expected: file listed without error.

- [ ] **Step 3: Commit**

```bash
git add youtube/youtube-hide-shorts-shelf.user.js
git commit -m "feat: add YouTube hide shorts shelf userscript"
```

---

### Task 2: Manual verification in Safari

- [ ] **Step 1: Install the script**

Open the Userscripts Safari extension, add `youtube/youtube-hide-shorts-shelf.user.js`, and enable it.

- [ ] **Step 2: Verify Shorts shelf is hidden on home page**

Navigate to `https://www.youtube.com/`. Confirm no Shorts shelf/row is visible in the feed.

- [ ] **Step 3: Verify normal content is unaffected**

Open a regular video watch page (e.g. `https://www.youtube.com/watch?v=dQw4w9WgXcQ`). Confirm the page loads and displays normally.

- [ ] **Step 4: Verify persistence across SPA navigation**

From the home page, click into a video, then navigate back to home. Confirm the Shorts shelf remains hidden.

---

### Task 3: Commit spec and plan documents

- [ ] **Step 1: Commit docs**

```bash
git add docs/superpowers/specs/2026-03-23-youtube-hide-shorts-shelf-design.md docs/superpowers/plans/2026-03-23-youtube-hide-shorts-shelf.md
git commit -m "docs: add YouTube hide shorts shelf spec and plan"
```
