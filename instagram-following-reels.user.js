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

        // Ensure URL has ?variant=following — Instagram uses this to load the Following feed
        if (!window.location.search.includes('variant=following')) {
            history.replaceState(null, '', '/?variant=following');
        }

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

    function isReelArticle(article) {
        // Strategy 1: contains a link to a reel
        if (article.querySelector('a[href*="/reel/"]')) return true;

        // Strategy 2: contains an SVG labelled as a reel
        for (const svg of article.querySelectorAll('svg[aria-label]')) {
            if (/reel/i.test(svg.getAttribute('aria-label'))) return true;
        }

        return false;
    }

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

    hideReels();

    // MutationObserver to catch lazy-loaded content
    if (document.body) {
        let hideReelsTimer;
        const observer = new MutationObserver(() => {
            clearTimeout(hideReelsTimer);
            hideReelsTimer = setTimeout(() => {
                hideReels();
                switchToFollowing();
            }, 100);
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    // SPA navigation handler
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

})();
