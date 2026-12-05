# Release process

This process governs changes to the public SG-FRS-2023 application. A Git merge, Pages deployment and GitHub Release are separate events and must be verified separately.

## 1. Versioning

Use semantic versioning:

- **Patch** (`1.9.x`): clinical-rule corrections, safety refinements, bug fixes, documentation and compatible usability changes.
- **Minor** (`1.x.0`): backward-compatible user-facing functionality.
- **Major** (`x.0.0`): breaking changes to supported workflows, inputs or outputs.

The v1.9.3 → v1.9.4 change is a patch release. Do not use a four-part version such as `v1.9.3.1`.

Keep these identifiers aligned:
- `APP_VERSION` and visible app version in `index.html`.
- Service-worker cache name in `sw.js`.
- Changelog and release notes.
- Release audit and source register.
- Git tag and GitHub Release title.

The icon / manifest query marker (`v=1.9.11`) is an asset revision, not the application version.

## 2. Development and review

1. Create a feature branch from the current `main`.
2. Make focused changes; preserve existing clinical behaviour unless a source-based correction requires a change.
3. Update regression tests for every changed threshold, unit, pathway, state transition or dose boundary.
4. Update [SOURCES.md](../SOURCES.md) when a source, threshold or clinical interpretation changes.
5. Review the complete diff, including documentation, PWA assets and privacy disclosures.
6. Keep the pull request draft until code review, source review and automated checks are ready.

Never force-push or delete `main`. Do not bypass a required review or status check.

## 3. Clinical release gate

Before a clinical release:

- Recheck current ACE, MOH / Healthier SG and Singapore product-information sources.
- Record the source version, date, exact clinical rule and affected implementation.
- Check units, inclusive / exclusive boundaries, treatment status, missing values and special populations.
- Run source-derived synthetic cases and boundary tests.
- Confirm that a clinical score or genetic result is not presented as an automatic diagnosis.
- Document unresolved limitations plainly.

Independent clinician review should be obtained where available and appropriate. If it has not been obtained, say so explicitly; engineering tests are not a substitute for clinical sign-off.

## 4. Automated and manual verification

Required automated check:

```bash
node --test tests/*.test.mjs
```

Run with Node.js 24. The GitHub Actions regression workflow must pass on the exact candidate commit. Review the complete workflow result, not just the workflow badge.

Before publication, perform and record a manual smoke test on supported desktop and mobile browsers:
- First load and refresh.
- Core SG-FRS calculation and incomplete-input handling.
- FH assessment, historical LDL-C and GAC prompt.
- LDL-C target / treatment pathway.
- CrCl calculation and renal boundaries.
- TG thresholds, previous pancreatitis and fibrate prompts.
- Reset, theme, copy, share and print.
- Keyboard navigation, focus behaviour and 200% zoom.
- PWA install, offline launch, reconnection and service-worker update.

Record device model, OS, browser, date and tested commit SHA. Do not claim a full device matrix when only a subset was tested.

## 5. Merge and deployment

1. Confirm the pull request targets `main` and has no unresolved review threads.
2. Confirm required status checks are successful and branch protection is satisfied.
3. Mark the PR ready for review.
4. Merge using the repository's configured merge policy. Do not bypass protection.
5. Confirm the resulting `main` commit and the GitHub Pages deployment workflow.
6. Verify the public URL loads the expected application version and that the service worker reports the new cache version.

The Pages workflow runs regression tests before building and deploying the static site. A successful feature-branch preview does not update production.

## 6. Tag and publish

After the successful deployment:

1. Create an annotated tag matching the app version (for example, `v1.9.4`) on the exact deployed `main` commit.
2. Create the GitHub Release from that tag.
3. Attach the corresponding release notes.
4. Confirm the tag target, release commit and deployed `main` SHA match.
5. Perform a post-release smoke test and record the result in `PRE_RELEASE_AUDIT.md`.

Do not describe a version as officially released until the tag, GitHub Release and deployment are verified.

## 7. Rollback

If a release causes a blocking defect:

1. Stop further release activity and identify the affected commit / asset cache.
2. Revert the offending change through a reviewed pull request.
3. Confirm regression checks and Pages deployment on the revert.
4. Increment the service-worker cache version so clients can fetch the corrected app shell.
5. Record the incident, impact, correction and affected release tag.

Do not silently retag an existing release. Publish a new patch version for a correction.

## 8. Release evidence

For every release, retain:
- Release tag and commit SHA.
- Pull request and review status.
- Regression workflow URL and test count.
- Pages deployment workflow URL.
- Source review date and source versions.
- Manual smoke-test matrix.
- Independent clinical sign-off status.
- Known limitations and post-release smoke-test result.
