// ==UserScript==
// @name         Instagram - Hide Reels Safely
// @namespace    martin.instagram.hide.reels
// @version      1.0.0
// @description  Hides reels-related UI without breaking profiles or stories
// @match        https://www.instagram.com/*
// @run-at       document-end
// @inject-into  content
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const DEBUG = false;
  const STYLE_ID = 'martin-ig-hide-reels-safe-style';
  let lastHref = location.href;

  function log(...args) {
    if (DEBUG) console.log('[IG Hide Reels]', ...args);
  }

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;

    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      /* Exact reels nav / reel links only */
      a[href="/reels/"],
      a[href="/reels"],
      a[href^="/reel/"],
      a[href^="/reels/"] {
        display: none !important;
        visibility: hidden !important;
        pointer-events: none !important;
      }
    `;

    (document.head || document.documentElement).appendChild(style);
  }

  function hideElement(el) {
    if (!el || el.dataset.martinIgHiddenReels === '1') return;
    el.dataset.martinIgHiddenReels = '1';
    el.style.setProperty('display', 'none', 'important');
    el.style.setProperty('visibility', 'hidden', 'important');
    el.style.setProperty('pointer-events', 'none', 'important');
  }

  function isReelHref(href) {
    if (!href) return false;
    return (
      href === '/reels/' ||
      href === '/reels' ||
      href.startsWith('/reel/') ||
      href.startsWith('/reels/')
    );
  }

  function hideDirectReelLinks(root = document) {
    const links = root.querySelectorAll('a[href]');
    for (const link of links) {
      const href = link.getAttribute('href');
      if (!isReelHref(href)) continue;

      // Hide only the anchor itself by default
      hideElement(link);

      // If it is clearly a card/tile wrapper, hiding the nearest article/li is safe enough
      const safeContainer =
        link.closest('article') ||
        link.closest('li');

      if (safeContainer) {
        hideElement(safeContainer);
      }
    }
  }

  function hideReelsTextButtons(root = document) {
    const candidates = root.querySelectorAll('a, button, [role="button"], span, div');
    for (const el of candidates) {
      const text = (el.textContent || '').trim();
      if (!text) continue;

      if (!/^reels?$/i.test(text)) continue;

      const clickable = el.matches('a, button, [role="button"]')
        ? el
        : el.closest('a, button, [role="button"]');

      if (!clickable) continue;

      // Only hide if this looks like nav/UI, not page content
      const hasReelHref =
        clickable.tagName === 'A' &&
        isReelHref(clickable.getAttribute('href'));

      const aria = (clickable.getAttribute('aria-label') || '').toLowerCase();
      const title = (clickable.getAttribute('title') || '').toLowerCase();

      if (hasReelHref || aria.includes('reel') || title.includes('reel')) {
        hideElement(clickable);
      }
    }
  }

  function hideExploreReelTiles(root = document) {
    // Conservative rule:
    // if an article/li contains a direct reel link, hide that article/li only.
    const containers = root.querySelectorAll('article, li');
    for (const container of containers) {
      if (container.dataset.martinIgCheckedReels === '1') continue;
      container.dataset.martinIgCheckedReels = '1';

      const reelLink = container.querySelector('a[href^="/reel/"], a[href^="/reels/"]');
      if (reelLink) {
        hideElement(container);
      }
    }
  }

  function scan(root = document) {
    injectStyle();
    hideDirectReelLinks(root);
    hideReelsTextButtons(root);
    hideExploreReelTiles(root);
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
    window.addEventListener('hashchange', handleRouteChange, true);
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
    patchHistory();
    observeDom();

    scan(document);
    setTimeout(() => scan(document), 300);
    setTimeout(() => scan(document), 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();