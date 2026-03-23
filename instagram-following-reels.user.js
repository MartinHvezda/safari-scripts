// ==UserScript==
// @name         Instagram Following Feed Redirect + Hide Reels
// @namespace    martin.instagram.following
// @version      1.0.0
// @description  Redirect Instagram home to ?variant=following and hide reels UI on SPA navigation
// @match        https://www.instagram.com/*
// @run-at       document-start
// @inject-into  content
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const DEBUG = false;
  const HOME_PATHS = ['/', ''];

  function log(...args) {
    if (DEBUG) console.log('[IG Following Redirect]', ...args);
  }

  function isHomePage(url = new URL(location.href)) {
    return HOME_PATHS.includes(url.pathname);
  }

  function hasFollowingVariant(url = new URL(location.href)) {
    return url.searchParams.get('variant') === 'following';
  }

  function redirectToFollowing() {
    const url = new URL(location.href);

    if (!isHomePage(url)) return;
    if (hasFollowingVariant(url)) return;

    url.searchParams.set('variant', 'following');
    log('Redirecting to', url.toString());

    // replaceState avoids polluting history
    location.replace(url.toString());
  }

  function removeReelElements(root = document) {
    // Hide links/cards/buttons that point to reels
    const selectors = [
      'a[href^="/reels/"]',
      'a[href*="/reel/"]',
      'a[href*="/reels/"]',
      'a[href="/reels/"]',
      'a[href="/reels"]',
      'a[href*="reels"]',
      'a[role="link"][href*="/reel/"]',
      'a[role="link"][href*="/reels/"]'
    ];

    for (const selector of selectors) {
      root.querySelectorAll(selector).forEach((el) => {
        const container =
          el.closest('article') ||
          el.closest('div[role="button"]') ||
          el.closest('section') ||
          el.closest('div');
        (container || el).style.setProperty('display', 'none', 'important');
      });
    }

    // Hide nav items or labels mentioning Reels
    const textCandidates = root.querySelectorAll('a, div, span');
    for (const el of textCandidates) {
      const text = (el.textContent || '').trim();
      if (!text) continue;

      if (/^reels?$/i.test(text)) {
        const container =
          el.closest('a') ||
          el.closest('div[role="button"]') ||
          el.closest('li') ||
          el.closest('div');
        if (container) {
          container.style.setProperty('display', 'none', 'important');
        }
      }
    }
  }

  function injectCSS() {
    const css = `
      a[href^="/reels/"],
      a[href*="/reel/"],
      a[href*="/reels/"],
      a[href="/reels/"],
      a[href="/reels"] {
        display: none !important;
        visibility: hidden !important;
      }
    `;

    const style = document.createElement('style');
    style.id = 'martin-ig-hide-reels';
    style.textContent = css;

    const append = () => {
      if (!document.getElementById(style.id)) {
        (document.head || document.documentElement).appendChild(style);
      }
    };

    append();
    new MutationObserver(append).observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  let scheduled = false;

  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;

    requestAnimationFrame(() => {
      scheduled = false;
      try {
        redirectToFollowing();
        removeReelElements(document);
      } catch (e) {
        console.error('[IG Following Redirect] Error:', e);
      }
    });
  }

  function patchHistory() {
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      const result = originalPushState.apply(this, args);
      setTimeout(scheduleApply, 0);
      return result;
    };

    history.replaceState = function (...args) {
      const result = originalReplaceState.apply(this, args);
      setTimeout(scheduleApply, 0);
      return result;
    };

    window.addEventListener('popstate', scheduleApply, true);
    window.addEventListener('hashchange', scheduleApply, true);
  }

  function observeDom() {
    const observer = new MutationObserver(() => {
      scheduleApply();
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function bootstrap() {
    injectCSS();
    patchHistory();
    observeDom();

    // Initial runs
    scheduleApply();
    setTimeout(scheduleApply, 300);
    setTimeout(scheduleApply, 1000);
    setInterval(() => {
      // Safety net for cases where Instagram internally rewrites state
      if (isHomePage() && !hasFollowingVariant()) {
        redirectToFollowing();
      }
      removeReelElements(document);
    }, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();