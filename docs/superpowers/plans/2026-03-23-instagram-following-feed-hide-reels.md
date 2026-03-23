# Instagram Following Feed + Hide Reels Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Produce a single Safari userscript that auto-switches the Instagram home feed to "Following" and hides all reel content site-wide.

**Architecture:** Single self-contained IIFE in one `.user.js` file. A `MutationObserver` watches the DOM continuously for reel content to hide. `history.pushState` is wrapped to detect SPA navigation and re-trigger the Following tab switch with a 500ms debounce. No external dependencies, no build step.

**Tech Stack:** Vanilla JS, Userscripts Safari extension (quoid), `@run-at document-idle`, `@grant none`

---

## File Structure

| Action | Path | Responsibility |
|--------|------|----------------|
| Create | `instagram-following-reels.user.js` | Entire userscript — metadata + all logic |

---

### Task 1: Scaffold the userscript file

**Files:**
- Create: `instagram-following-reels.user.js`

- [ ] **Step 1: Create the file with metadata header and empty IIFE wrapper**

```js
// ==UserScript==
// @name         Instagram: Following Feed + Hide Reels
// @namespace    https://instagram.com
// @version      1.0
// @description  Auto-switch to Following feed and hide all Reels on Instagram
// @match        https://www.instagram.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

})();
```

- [ ] **Step 2: Install in Safari Userscripts and verify the script loads**

Open Safari → Userscripts extension → add the file.
Visit `https://www.instagram.com/` and open the browser console.
Add `console.log('script loaded')` inside the IIFE, save, reload.
Expected: `script loaded` appears in the console.
Remove the log line when confirmed.

- [ ] **Step 3: Commit**

```bash
git init
git add instagram-following-reels.user.js
git commit -m "feat: scaffold userscript with metadata"
```

---

### Task 2: Inject CSS to permanently hide the Reels nav link

**Files:**
- Modify: `instagram-following-reels.user.js`

- [ ] **Step 1: Add the `injectReelsNavCSS` function and call it immediately**

Add inside the IIFE, before the closing `})();`:

```js
function injectReelsNavCSS() {
    const style = document.createElement('style');
    style.textContent = `
        a[href="/reels/"],
        a[href="/reels/"] ~ *,
        li:has(a[href="/reels/"]) {
            display: none !important;
        }
    `;
    document.head.appendChild(style);
}

injectReelsNavCSS();
```

- [ ] **Step 2: Verify in Safari**

Visit `https://www.instagram.com/`.
Expected: The "Reels" icon/link is gone from the left sidebar (desktop) or bottom nav (mobile layout).

- [ ] **Step 3: Commit**

```bash
git add instagram-following-reels.user.js
git commit -m "feat: hide reels nav link via injected CSS"
```

---

### Task 3: Implement `switchToFollowing()`

**Files:**
- Modify: `instagram-following-reels.user.js`

- [ ] **Step 1: Add the `followingClicked` flag and `switchToFollowing` function**

Add inside the IIFE after `injectReelsNavCSS()`:

```js
let followingClicked = false;

function switchToFollowing() {
    if (window.location.pathname !== '/') return;
    if (followingClicked) return;

    const tabs = document.querySelectorAll('[role="tab"]');
    for (const tab of tabs) {
        if (tab.textContent.trim() === 'Following') {
            if (tab.getAttribute('aria-selected') !== 'true') {
                tab.click();
                followingClicked = true;
            } else {
                // Already on Following — just set the flag
                followingClicked = true;
            }
            return;
        }
    }
}
```

- [ ] **Step 2: Call it with a 500ms delay on initial load**

```js
setTimeout(switchToFollowing, 500);
```

- [ ] **Step 3: Verify in Safari**

Navigate away from Instagram, then visit `https://www.instagram.com/`.
Expected: After ~500ms the feed switches from "For you" to "Following".
If the tabs aren't found yet, open the console and run `document.querySelectorAll('[role="tab"]')` to check what Instagram is rendering — adjust the text match if needed.

- [ ] **Step 4: Commit**

```bash
git add instagram-following-reels.user.js
git commit -m "feat: auto-switch home feed to Following tab"
```

---

### Task 4: Implement `hideReels()`

**Files:**
- Modify: `instagram-following-reels.user.js`

- [ ] **Step 1: Add the article-level reel detection helper**

```js
function isReelArticle(article) {
    // Strategy 1: contains a link to a reel
    if (article.querySelector('a[href*="/reel/"]')) return true;

    // Strategy 2: contains an SVG labelled as a reel
    for (const svg of article.querySelectorAll('svg[aria-label]')) {
        if (/reel/i.test(svg.getAttribute('aria-label'))) return true;
    }

    return false;
}
```

- [ ] **Step 2: Add the carousel detection helper**

```js
function findReelCarouselRoot(labelEl) {
    // Walk up until we find an ancestor whose parent also contains <article> elements
    // (meaning this ancestor is at feed level). Cap at 15 levels.
    let el = labelEl.parentElement;
    for (let i = 0; i < 15; i++) {
        if (!el || el === document.body) break;
        if (el.parentElement && el.parentElement.querySelector('article')) {
            return el;
        }
        el = el.parentElement;
    }
    return labelEl; // fallback: hide the label element itself
}
```

- [ ] **Step 3: Add the main `hideReels` function**

```js
function hideReels() {
    // Hide reel articles
    for (const article of document.querySelectorAll('article:not([data-reel-checked])')) {
        article.dataset.reelChecked = 'true';
        if (isReelArticle(article)) {
            article.style.setProperty('display', 'none', 'important');
        }
    }

    // Hide "Reels for you" carousels
    for (const el of document.querySelectorAll('span, h1, h2, h3')) {
        if (el.dataset.reelChecked) continue;
        const text = el.textContent.trim();
        if (text === 'Reels' || text === 'Reels for you') {
            el.dataset.reelChecked = 'true';
            const root = findReelCarouselRoot(el);
            root.style.setProperty('display', 'none', 'important');
        }
    }
}
```

- [ ] **Step 4: Call `hideReels()` once immediately for any already-present content**

```js
hideReels();
```

- [ ] **Step 5: Verify in Safari**

Scroll through the Instagram home feed.
Expected: Posts linking to `/reel/` URLs are gone. "Reels for you" carousels are gone.
If something isn't hidden, open the console, inspect the element, and confirm which detection strategy should catch it.

- [ ] **Step 6: Commit**

```bash
git add instagram-following-reels.user.js
git commit -m "feat: hide reel articles and carousels from feed"
```

---

### Task 5: Wire up MutationObserver and SPA navigation hooks

**Files:**
- Modify: `instagram-following-reels.user.js`

- [ ] **Step 1: Add the `MutationObserver` to catch lazy-loaded content**

```js
if (document.body) {
    const observer = new MutationObserver(hideReels);
    observer.observe(document.body, { childList: true, subtree: true });
}
```

- [ ] **Step 2: Add the SPA navigation handler**

```js
function onNavigate() {
    followingClicked = false;
    setTimeout(switchToFollowing, 500);
}

const _pushState = history.pushState.bind(history);
history.pushState = function (...args) {
    _pushState(...args);
    onNavigate();
};

window.addEventListener('popstate', onNavigate);
```

- [ ] **Step 3: Verify SPA navigation in Safari**

From the home page, navigate to a profile, then click the Instagram logo to go back home.
Expected: The feed switches to "Following" again within ~500ms.
Also scroll the feed after returning — newly loaded posts containing reels should be hidden.

- [ ] **Step 4: Commit**

```bash
git add instagram-following-reels.user.js
git commit -m "feat: wire MutationObserver and SPA navigation hooks"
```

---

### Task 6: Final integration verification

**Files:**
- Read: `instagram-following-reels.user.js` (verify final state)

- [ ] **Step 1: Full end-to-end checklist in Safari**

| # | Scenario | Expected |
|---|----------|----------|
| 1 | Cold load `instagram.com/` | Feed switches to "Following" within 500ms |
| 2 | Navigate to a profile then press back | Feed switches to "Following" again |
| 3 | Scroll the home feed | No inline reel posts visible |
| 4 | Check for "Reels for you" carousels | Not visible |
| 5 | Check left sidebar / bottom nav | "Reels" link not visible |
| 6 | Visit `instagram.com/explore/` | No JS errors in console |
| 7 | Visit a profile page | No unintended content hidden |

- [ ] **Step 2: Bump version if any fixes were made during verification**

Update `@version` in the metadata header if the script changed during this task.

- [ ] **Step 3: Final commit**

```bash
git add instagram-following-reels.user.js
git commit -m "feat: instagram following feed + hide reels userscript complete"
```
