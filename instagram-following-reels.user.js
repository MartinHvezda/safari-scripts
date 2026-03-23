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

    function injectReelsNavCSS() {
        const style = document.createElement('style');
        style.textContent = `
            a[href="/reels/"],
            li:has(a[href="/reels/"]) {
                display: none !important;
            }
        `;
        document.head.appendChild(style);
    }

    injectReelsNavCSS();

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

    setTimeout(switchToFollowing, 500);

})();
