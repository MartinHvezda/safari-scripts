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

    // On initial load: if on home without variant=following, redirect immediately
    if (window.location.pathname === '/' && !window.location.search.includes('variant=following')) {
        window.location.replace('/?variant=following');
    }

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
            hideReelsTimer = setTimeout(hideReels, 100);
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    // Intercept SPA navigation to home: inject variant=following before Instagram's router sees it
    const _pushState = history.pushState.bind(history);
    history.pushState = function (...args) {
        if (args[2] != null) {
            try {
                const url = new URL(String(args[2]), location.href);
                if (url.pathname === '/' && url.search === '') {
                    args[2] = '/?variant=following';
                }
            } catch (e) {}
        }
        _pushState(...args);
    };

    // Handle browser back/forward: if landed on home without variant, redirect
    window.addEventListener('popstate', () => {
        if (window.location.pathname === '/' && !window.location.search.includes('variant=following')) {
            window.location.replace('/?variant=following');
        }
    });

})();
