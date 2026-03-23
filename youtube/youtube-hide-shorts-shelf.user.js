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
