// ==UserScript==
// @name         Instagram - Force Home to Following
// @namespace    martin.instagram.following
// @version      1.1.0
// @description  Force Instagram home feed to open in Following every time you return home
// @match        https://www.instagram.com/*
// @run-at       document-start
// @inject-into  content
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  const DEBUG = false;
  let lastHref = location.href;
  let redirectCooldown = false;

  function log(...args) {
    if (DEBUG) console.log('[IG Following]', ...args);
  }

  function isHomeUrl(urlString = location.href) {
    const url = new URL(urlString, location.origin);
    return url.pathname === '/' || url.pathname === '';
  }

  function hasFollowingVariant(urlString = location.href) {
    const url = new URL(urlString, location.origin);
    return url.searchParams.get('variant') === 'following';
  }

  function forceFollowingIfNeeded() {
    if (redirectCooldown) return;
    if (!isHomeUrl()) return;
    if (hasFollowingVariant()) return;

    const url = new URL(location.href);
    url.searchParams.set('variant', 'following');

    redirectCooldown = true;
    log('Hard redirect to following:', url.toString());

    // This is the important part: hard navigation, not just replaceState.
    location.replace(url.toString());

    setTimeout(() => {
      redirectCooldown = false;
    }, 1200);
  }

  function onRoutePossiblyChanged() {
    const href = location.href;
    if (href === lastHref) return;

    lastHref = href;
    log('Route changed:', href);

    // Let Instagram update first, then enforce.
    setTimeout(forceFollowingIfNeeded, 0);
    setTimeout(forceFollowingIfNeeded, 100);
    setTimeout(forceFollowingIfNeeded, 400);
    setTimeout(forceFollowingIfNeeded, 900);
  }

  function patchHistory() {
    const originalPushState = history.pushState;
    const originalReplaceState = history.replaceState;

    history.pushState = function (...args) {
      const result = originalPushState.apply(this, args);
      onRoutePossiblyChanged();
      return result;
    };

    history.replaceState = function (...args) {
      const result = originalReplaceState.apply(this, args);
      onRoutePossiblyChanged();
      return result;
    };

    window.addEventListener('popstate', onRoutePossiblyChanged, true);
    window.addEventListener('hashchange', onRoutePossiblyChanged, true);
  }

  function observeSpaChanges() {
    const observer = new MutationObserver(() => {
      if (location.href !== lastHref) {
        onRoutePossiblyChanged();
        return;
      }

      // Important: when already on "/", Instagram may silently swap content
      // and remove the query param without changing URL first.
      if (isHomeUrl() && !hasFollowingVariant()) {
        forceFollowingIfNeeded();
      }
    });

    observer.observe(document.documentElement, {
      childList: true,
      subtree: true
    });
  }

  function startSafetyLoop() {
    setInterval(() => {
      if (isHomeUrl() && !hasFollowingVariant()) {
        forceFollowingIfNeeded();
      }
    }, 1200);
  }

  function bootstrap() {
    patchHistory();
    observeSpaChanges();
    startSafetyLoop();

    forceFollowingIfNeeded();
    setTimeout(forceFollowingIfNeeded, 200);
    setTimeout(forceFollowingIfNeeded, 800);
    setTimeout(forceFollowingIfNeeded, 1500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }
})();