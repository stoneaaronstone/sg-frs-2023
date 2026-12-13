# Offline, service-worker and safe-failure audit

**Current release status:** v2.0.1 was published on 13 December 2026 (tag target `59be9e4150fdbe494b35f1c83dec75f19ccb068a`); current service-worker cache generation is `sg-frs-2023-v132`. This review's original observations and v2.0.0 addendum below are historical. PR #272's first-controller reload fix is included in the published tag via PR #273. See [current validation evidence](../validation.md) for exact release and post-merge checks.


**Historical v2.0.0 release reconciliation:** 9 December 2026. The original v74/previous-application-version statements below are historical observations, not current service-worker configuration.

**Audit ID:** TECH-PWA-001  
**Date:** 8 December 2026  
**Scope:** Static inspection of service-worker install/activate/fetch/message handlers, app-side connectivity/cache status handling, install tests and browser-smoke configuration. No live offline or multi-version browser test was run.

## Implementation inspected

- `sw.js` identifies itself as service-worker v74 for app v1.9.4.
- The worker precaches `index.html` first, then all required local stylesheets and JavaScript modules. A required asset that returns a non-OK response rejects installation before `skipWaiting()`, leaving the previous active worker in place.
- Icons, manifest and social artwork are optional precache assets; their failure is logged but does not block calculator operation.
- Activation removes older caches with the `sg-frs-2023-` prefix only after the new worker has installed and activated, then claims clients.
- App-shell navigation and `index.html` use network-first handling with a 4-second timeout. A successful network response refreshes both root and index cache entries; non-OK responses and network/timeout errors fall back to the cached shell when available.
- Other navigations and non-allowlisted GET requests remain network-only. Explicitly allowlisted static assets use cache-first handling.
- The worker stores app-shell refresh metadata and provides separate messages for cache provenance and a connectivity probe. The probe bypasses the worker fetch handler, uses a unique no-store request and distinguishes same-origin HTTP errors from inability to reach the app origin.
- The UI labels network status separately from offline-cache readiness, reports when the service worker has not taken control, and refreshes connectivity status on online/offline, focus, visibility and controller changes.

## Verification inspected

- `tests/service-worker-install.test.mjs` verifies:
  - a required core asset failure prevents activation;
  - optional artwork failure does not prevent activation;
  - every local script and stylesheet referenced by the app shell is declared in the required precache, app-shell manifest and cache-first allowlist;
  - the test asserts the current cache version string.
- `tests/browser-smoke.mjs` creates its Playwright context with `serviceWorkers: "block"`. Its smoke coverage therefore does not exercise the actual service worker.
- `.github/workflows/test.yml` runs the Node test suite, Chromium smoke and axe scan. The Chromium job inherits the service-worker-blocking behavior in the test script.

## Findings

1. **No confirmed service-worker logic defect identified by static inspection.** The install gate, required-versus-optional asset distinction, network-first app-shell strategy, bounded request timeout, cached-shell fallback, cache-version cleanup and connectivity/cache-status separation are coherent in the inspected code.
2. **Confirmed runtime verification gap — fetch and offline lifecycle behavior.** Existing service-worker tests do not execute the worker's fetch handler. There are no tests in the inspected service-worker test file for root/index navigation while offline, timeout fallback, non-OK HTTP fallback, cache-miss failure, refresh metadata, network-probe classification, activation cleanup or client notification.
3. **Confirmed browser integration gap.** The current Chromium smoke test blocks service workers, so CI does not establish that the deployed PWA actually loads offline, survives an interrupted update, or reports connectivity/cache state accurately in a real browser context.
4. **Operational boundary.** Cache-first static resources depend on a successful install of the corresponding versioned worker. If installation fails, the prior worker remains active; users may continue running the prior cached app until a later update succeeds. The UI should not be interpreted as proving that the browser has installed the newest release or that the cached app is clinically current.
5. **Failure behavior when no shell cache exists.** If the network request fails and no cached shell can be found, the worker propagates the network failure rather than fabricating a response. This is a safe failure, but the first-visit/offline case cannot provide the app and requires a network connection for initial installation.

## Recommended verification work

Add an isolated service-worker harness or Playwright suite that exercises the actual worker behavior with controlled network and cache conditions. At minimum test:
- successful online install and subsequent offline root/index navigation;
- required asset failure while an older worker remains active;
- timeout, rejected fetch and HTTP 5xx fallback to the cached shell;
- no-cache behavior when both network and cache are unavailable;
- successful network refresh updating root and index entries and metadata;
- same-origin HTTP error versus offline/redirected-away connectivity probe classification;
- cache cleanup only after successful activation;
- client status messages and stale request IDs;
- an update from one worker version to another, including offline behavior during the update.

Tests should assert both response content and status metadata. Do not treat a cache hit as proof that the cached clinical content is the latest release; retain visible freshness/provenance limitations.

## Disposition

No confirmed new code defect was established in this static review. No application code, tests, service-worker version, cache policy or deployment configuration was changed.

This audit is not a live offline test, cross-browser PWA validation, deployment verification, clinical validation or release sign-off. The runtime verification gap should be closed before making a strong claim of verified offline reliability.


## Historical v2.0.0 release and then-current-main delta

At the time of this historical 9 December 2026 reconciliation, the published application version was v2.0.0 and the service-worker cache generation was `sg-frs-2023-v108`. On current `main` after PR #141, the required app-shell list is reconciled against the 36 local script imports in `index.html` and the stylesheet; optional manifest/artwork entries remain separate from required clinical modules. The install-contract tests assert that every local script and stylesheet is present in the required list, app-shell list and cache-first allowlist. PR #141 moved five UI/state responsibilities into ordered classic-script files under `src/` and updated the service-worker asset manifests. This does not close the previously identified runtime verification gap: the existing Chromium smoke context blocks service workers, and live offline navigation, timeout/error fallback, interrupted updates and cache lifecycle still require dedicated runtime testing.
