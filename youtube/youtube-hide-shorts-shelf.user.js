// ==UserScript==
// @name         YouTube - Hide Shorts Shelf
// @namespace    martin.youtube.hide.shorts.shelf
// @version      2.3.0
// @description  Hides the Shorts shelf from the YouTube home feed
// @match        https://www.youtube.com/*
// @run-at       document-start
// @inject-into  content
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const DEBUG = false;
  const STYLE_ID = 'martin-yt-hide-shorts-style';
  const HIDDEN_ATTR = 'data-martin-yt-shorts-hidden';
  let lastHref = location.href;

  function log(...args) {
    if (DEBUG) console.log('[YT Hide Shorts]', ...args);
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      ytd-reel-shelf-renderer,
      ytd-rich-section-renderer:has(ytd-reel-shelf-renderer),
      ytm-rich-section-renderer:has(a[href^="/shorts/"]) {
        display: none !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  function hideElement(el) {
    if (!el || el.getAttribute(HIDDEN_ATTR) === '1') return;
    el.setAttribute(HIDDEN_ATTR, '1');
    el.style.setProperty('display', 'none', 'important');
  }

  function scan(root = document) {
    // Desktop: hide by element type
    const shelves = root.querySelectorAll('ytd-reel-shelf-renderer');
    for (const shelf of shelves) {
      const section = shelf.closest('ytd-rich-section-renderer') || shelf;
      hideElement(section);
    }

    // Mobile: anchor on Shorts links, which are stable and unique to the Shorts shelf
    const shortsLinks = root.querySelectorAll('a[href^="/shorts/"]');
    const seenSections = new Set();
    for (const link of shortsLinks) {
      const section = link.closest('ytm-rich-section-renderer');
      if (section && !seenSections.has(section)) {
        seenSections.add(section);
        hideElement(section);
      }
    }

    // Fallback: hide rich sections whose title text is "Shorts"
    // Guards against YouTube renaming the custom element in future
    const sections = root.querySelectorAll('ytd-rich-section-renderer');
    for (const section of sections) {
      if (section.getAttribute(HIDDEN_ATTR) === '1') continue;
      const titleEl = section.querySelector('#title, .title, span[class*="title"]');
      if (titleEl && /^shorts$/i.test(titleEl.textContent.trim())) {
        hideElement(section);
      }
    }
  }

  function handleRouteChange() {
    if (location.href === lastHref) return;
    lastHref = location.href;
    log('Route changed:', lastHref);

    setTimeout(() => scan(document), 50);
    setTimeout(() => scan(document), 250);
    setTimeout(() => scan(document), 800);
  }

  function patchHistory() {
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      const result = originalPushState.apply(this, args);
      handleRouteChange();
      return result;
    };

    history.replaceState = function (...args) {
      const result = originalReplaceState.apply(this, args);
      handleRouteChange();
      return result;
    };

    window.addEventListener('popstate', handleRouteChange, true);
  }

  function observeDom() {
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (!(node instanceof Element)) continue;
          scan(node);
        }
      }
      if (location.href !== lastHref) {
        handleRouteChange();
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function bootstrap() {
    injectStyle();
    patchHistory();
    observeDom();

    scan(document);
    setTimeout(() => scan(document), 300);
    setTimeout(() => scan(document), 1000);
  }

  // Inject CSS immediately (document-start, before DOM is parsed)
  injectStyle();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();
