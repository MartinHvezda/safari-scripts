# Design: Instagram Following Feed + Hide Reels Userscript

**Date:** 2026-03-23
**Target:** Safari + Userscripts extension (quoid)
**File:** `instagram-following-reels.user.js`

---

## Overview

A single userscript that runs on `https://www.instagram.com/*` and does two things:

1. Automatically switches the home feed to the "Following" tab on every visit
2. Hides all reel-related content across the entire site

---

## Architecture

Single `.user.js` file. No external dependencies. No `@grant` permissions needed. Runs at `document-idle`.

Three self-contained functions wired to a `MutationObserver` and SPA navigation hooks:

| Function | Responsibility |
|---|---|
| `switchToFollowing()` | On home page, clicks the "Following" tab if not already active |
| `hideReels()` | Hides reel content across the page using multiple detection strategies |
| `onNavigate()` | Called on SPA route changes — resets state and re-triggers both functions |

---

## Feature 1: Following Feed Switch

- Runs only when `window.location.pathname === '/'`
- Queries `[role="tab"]` elements, finds the one with text `"Following"`
- Checks `aria-selected` — if not `"true"`, clicks it
- `followingClicked` boolean flag prevents re-clicking on every DOM mutation while on the same page
- Flag resets in `onNavigate()` on every route change
- 500ms debounce after navigation gives Instagram time to render tabs before the click

---

## Feature 2: Reels Hiding

Four detection strategies applied to every new DOM node via `MutationObserver`:

| Strategy | Target |
|---|---|
| Link href | `<article>` containing `<a href="/reel/...">` |
| SVG aria-label | `<article>` containing SVG with `aria-label` matching "reel" (case-insensitive) |
| Reels carousels | Find any `<span>` or heading whose **exact trimmed text** is `"Reels"` or `"Reels for you"`. Walk up the DOM from that element until reaching an ancestor whose **parent also contains `<article>` elements** (i.e. the ancestor is a feed-level sibling of posts). Hide that ancestor. If no such ancestor is found within 15 levels, hide the element itself. |
| Reels nav link | `a[href="/reels/"]` and its parent `<li>` — hidden once via an injected `<style>` tag on script init (not per-mutation) |

- Each processed `<article>` gets `data-reel-checked="true"` to avoid re-evaluation on subsequent mutations
- Carousel containers get `data-reel-checked="true"` the same way
- The nav link is handled by a single injected `<style>` block — no per-mutation work needed
- Articles and carousels are hidden with `el.style.setProperty('display', 'none', 'important')`
- Observer: `document.body` with null-guard (`if (!document.body) return`), `{ childList: true, subtree: true }`

---

## SPA Navigation Handling

Instagram is a React SPA — standard page load events don't fire on navigation.

- Wrap `history.pushState` (not `replaceState` — Instagram uses that for minor URL fixups, not full navigation) to detect route changes
- Listen to `window.addEventListener('popstate', ...)` for back/forward
- On each navigation: reset `followingClicked`, then call `switchToFollowing()` after a `setTimeout` of 500ms (gives Instagram time to render the tabs)
- `hideReels()` is NOT called on navigation — it runs continuously via the `MutationObserver` which is always active

---

## Userscript Metadata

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
```

---

## Initialization Order

1. Inject the reels nav `<style>` block immediately
2. Set up `MutationObserver` on `document.body` (guarded: `if (!document.body) return`)
3. Wrap `history.pushState` and add `popstate` listener
4. Call `switchToFollowing()` once with a 500ms `setTimeout` for the initial page load

---

## Resilience Notes

- Relies on semantic attributes (`aria-label`, `href` patterns, `role="tab"`) rather than obfuscated CSS class names — more stable across Instagram updates
- If Instagram changes tab structure, `switchToFollowing()` will silently no-op (won't break anything)
- If reel detection misses new patterns, existing posts are unaffected
