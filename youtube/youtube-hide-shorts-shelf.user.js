// ==UserScript==
// @name         YouTube - Hide Shorts Shelf (mobile clean)
// @namespace    martin.youtube.hide.shorts.shelf
// @version      3.1.0
// @description  Hides Shorts shelves completely on YouTube mobile
// @match        https://www.youtube.com/*
// @match        https://m.youtube.com/*
// @run-at       document-start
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
      /* Hide the whole section if it contains Shorts */
      ytd-rich-section-renderer:has(ytd-reel-shelf-renderer),
      ytd-rich-section-renderer:has(ytd-rich-shelf-renderer),
      ytm-rich-section-renderer:has(ytm-reel-shelf-renderer),
      ytm-rich-section-renderer:has(ytm-shorts-lockup-view-model),
      ytm-item-section-renderer:has(ytm-reel-shelf-renderer),
      ytm-item-section-renderer:has(ytm-shorts-lockup-view-model) {
        display: none !important;
      }

      /* Fallbacks for mobile web */
      ytm-reel-shelf-renderer,
      ytm-shorts-lockup-view-model,
      ytd-reel-shelf-renderer,
      ytd-rich-shelf-renderer[is-shorts] {
        display: none !important;
      }
    `;

    (document.head || document.documentElement).appendChild(style);
  }

  injectStyle();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectStyle, { once: true });
  }
})();