# Verification and validation record

**Document version:** 1.0  
**Document owner:** Project maintainer  
**Last reviewed:** 7 December 2026  

**Published application release:** v1.9.4  
**Latest main baseline inspected:** `aa3ec239b27532919e28551d0ce4fc3d8ec2b5cc`  
**Verification date:** 7 December 2026  
**Record status:** commit-specific automated evidence; clinical validation remains outstanding

## 1. Latest main-baseline evidence

| Check | Result | Evidence |
|---|---|---|
| Node.js regression suite | Passed | [Run 47858510422](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47858510422) |
| Chromium browser smoke | Passed | [Run 47858510422](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47858510422) |
| CodeQL JavaScript/TypeScript | Passed | [Run 47857429823](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47857429823) |
| CodeQL Actions | Passed | [Run 47857429823](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47857429823) |
| GitHub Pages deployment attempt | Failed | [Run 47857429688](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47857429688) |

The successful regression and Chromium checks above are associated with the named main baseline. The Pages deployment attempt on that baseline failed after the Pages artifact had been packaged and uploaded successfully. The `actions/deploy-pages@v5` step then reported that it found zero artifacts with the run-specific name and advised retrying later. This points to an artifact-metadata/API retrieval failure in the deployment step; the logs do not show an application build or artifact-upload failure. The cause has not been independently confirmed and the deployment has not yet been rerun. Therefore this record does not claim that deployment from `aa3ec239b27532919e28551d0ce4fc3d8ec2b5cc` succeeded. The last previously recorded successful deployment was run [47853234906](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47853234906), from the earlier maintenance baseline `676665416c53691e8e874b511a472ad80497015a`.

## 2. Documentation-branch evidence

The privacy-link correction branch was checked separately. At commit `65e040976bd9fa06ebc10fc2c4a1e7bae13df198`, GitHub reported successful Node regression, Chromium browser smoke, CodeQL, and both CodeQL language/workflow analyses. Subsequent documentation commits in the current PR have not yet been verified; do not extend that pass status to later commits.

## 3. Test architecture

The repository uses several complementary test layers:

- **Node unit/regression:** `node --test tests/*.test.mjs`.
- **Pure helper tests:** focused tests for DLCN, CrCl context, statin intensity, pitavastatin/rosuvastatin renal rules and service-worker installation.
- **Source-contract tests:** assertions over HTML, source modules, manifests, documentation and service-worker asset declarations.
- **Browser smoke:** Playwright/Chromium exercises initial render, validation, selected clinical pathways, medication option availability, QR sharing and runtime errors.
- **Accessibility automation:** axe-core scan of selected rendered states plus static assertions for semantic markup and validation associations.
- **Deployment:** GitHub Pages workflow runs regression tests before packaging and deployment.

A test passing demonstrates only the asserted behaviour for the inputs and environment actually tested.

## 4. Manual testing status

The project owner has reported exploratory checks on Android, iPadOS and Windows, including selected TalkBack announcements and PWA/offline behaviours. These checks were informal and were not consistently recorded as a structured acceptance protocol with exact device/OS/browser versions, commit, scenarios and reproducible evidence. They are not independent acceptance testing.

## 5. Not established

The current evidence does not establish:

- independent clinical validation or clinician sign-off;
- independent pharmacist review of formulation-specific prescribing information;
- HSA classification, regulatory approval or SaMD conformity;
- penetration-test completion or formal security certification;
- WCAG 2.2 AA conformance;
- complete keyboard, screen-reader, zoom/reflow or cross-device usability;
- safe adoption in routine clinical practice or absence of latent defects;
- a successful Pages deployment from the latest main baseline named above.

## 6. Required next verification

1. Diagnose and resolve the failed Pages deployment attempt before claiming current-main deployment success.
2. Run the full CI suite against the final documentation PR head SHA.
3. Complete the source-to-code-to-test review in [clinical rule traceability](./clinical-rule-traceability.md).
4. Complete independent clinician and pharmacist review as described in the [clinical review plan](./clinical-review-and-usability-plan.md).
5. Complete manual keyboard, screen-reader, reflow and device/PWA acceptance using the [accessibility review protocol](./accessibility-audit.md).
6. Record exact commit, device, OS, browser, scenario, expected/observed result, reviewer and disposition.

## 7. Reproduction

Use Node.js 24:

```bash
node --test tests/*.test.mjs
```

For browser checks, use the repository's GitHub Actions workflow and inspect the complete run logs. Never substitute a feature-branch preview or an earlier successful run for evidence from the exact commit under review.
