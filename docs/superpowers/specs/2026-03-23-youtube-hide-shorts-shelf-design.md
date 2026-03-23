# YouTube Hide Shorts Shelf — Design Spec

**Date:** 2026-03-23
**Status:** Draft

## Goal

Hide the Shorts shelf/row from the YouTube home feed using a Safari userscript.

## Scope

- **In scope:** The Shorts shelf (`ytd-reel-shelf-renderer`) wherever it appears on YouTube. The primary target is the home page, but the CSS rule applies across all YouTube pages — it only has visible effect where YouTube renders the element.
- **Out of scope:** Shorts sidebar nav link, search results short-form video cards, channel pages.

## Approach

Pure CSS injection. A single `<style>` tag (ID: `martin-yt-hide-shorts-style`) is appended to `document.documentElement` at `document-start`, before the DOM is fully parsed. No DOM scanning, no MutationObserver, no history patching.

## Implementation

**File:** `youtube/youtube-hide-shorts-shelf.user.js`

**UserScript metadata:**
- `@match https://www.youtube.com/*`
- `@run-at document-start`
- `@inject-into content`
- `@grant none`

**CSS rule:**
```css
ytd-reel-shelf-renderer {
  display: none !important;
}
```

**Bootstrap:**
- On script execution (document-start), call `injectStyle()` which appends the `<style>` tag to `document.documentElement` (not `document.head`, which does not exist yet at this stage).
- Guard with an ID check (`document.getElementById('martin-yt-hide-shorts-style')`) to prevent duplicate injection if the script runs more than once.

## File Structure

```
youtube/
  youtube-hide-shorts-shelf.user.js
```

## Risks & Limitations

- If YouTube's SPA navigation re-renders the shelf without a page reload, the CSS rule persists in the DOM and continues to apply — no re-injection needed.
- `ytd-reel-shelf-renderer` is a stable custom element name consistent for several years, but YouTube could rename it in a future redesign. If that happens, upgrade to Option B (CSS + MutationObserver with text-based fallback).
