# Changelog

This file records published application releases and material post-release maintenance. Full historical release details remain in the versioned release notes.

## Unreleased maintenance

The following fixes are merged into `main` after v1.9.4 publication. They do not by themselves create a new application release.

- **Pitavastatin intensity:** classify 1–4 mg as moderate intensity, consistent with ACE ACG Table 1.
- **Severe triglycerides with dialysis:** ensure the severe-TG pathway includes dialysis-specific safety wording and specialist-assessment context.
- **High-intensity statin intolerance:** expose appropriate moderate-intensity alternatives and dose step-down options when the resolved pathway is moderate.
- **PWA installation integrity:** require the stylesheet and all local JavaScript app-shell modules to cache successfully before installation/activation; nonessential artwork remains optional.
- **Documentation:** consolidate stale operational notes and duplicated audit appendenda into canonical engineering, clinical, privacy and validation documents.

## v1.9.4 — 5 December 2026

Published 6 December 2026. See [v1.9.4 release notes](./docs/release-notes-v1.9.4.md) and the [GitHub Release](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.4).

## v1.9.3 — 3 December 2026

Published 3 December 2026. See [v1.9.3 release notes](./docs/release-notes-v1.9.3.md).

## Historical versions

Earlier release history is retained in Git tags and GitHub Releases. This file intentionally avoids reproducing the full implementation log.
