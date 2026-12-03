# Release management

**Document:** Controlled release procedure  
**Latest published tag:** v1.9.3  
**Displayed application version:** v1.9.3  
**Latest published release:** v1.9.3 (3 December 2026)  
**Latest deployed main commit:** `ce28b97b6145446a3a9e47281a2e867b2cbe0329`  
**Release commit:** `366af659951cccec2370cf2ebb21f08adb92686a`  
**Reviewed:** 3 December 2026

## 1. Release principles

- A commit on `main` may deploy to GitHub Pages automatically.
- A successful Pages deployment is not a tagged software release.
- A version string in the UI, changelog or README does not create a Git tag or GitHub Release.
- A candidate is not approved solely because automated tests pass.
- Do not publish a release tag until the maintainer explicitly approves the final candidate.

## 2. Version state

| Item | State |
|---|---|
| Latest published GitHub Release | [v1.9.3](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.3) |
| Latest production release tag | `v1.9.3` |
| Displayed application version | `v1.9.3` (version string retained; does not uniquely identify the deployed commit) |
| Latest published release | [v1.9.3](https://github.com/stoneaaronstone/sg-frs-2023/releases/tag/v1.9.3) |
| Release tag target | `366af659951cccec2370cf2ebb21f08adb92686a` |
| Latest deployed `main` | `ce28b97b6145446a3a9e47281a2e867b2cbe0329` (post-release FH workflow changes) |
| Regression workflow | [47127966044 — 144/144 passed](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966044) |
| Pages deployment | [47127966368 — succeeded](https://github.com/stoneaaronstone/sg-frs-2023/actions/runs/47127966368) |
| Formal release status | Post-release `main` changes deployed; no new release tag created |

Keep the application version, changelog, documentation and eventual tag consistent. Do not increment or retag casually after final verification.

## 3. Candidate preparation

1. Freeze scope and record the exact commit SHA.
2. Review the complete diff from the latest production tag, not only the latest commit.
3. Compare changed clinical logic with current authoritative sources.
4. Review input validation, state transitions, reset behaviour and failure handling.
5. Run regression tests locally and in CI.
6. Complete synthetic scenario testing and record inputs, expected outputs and results.
7. Complete browser/PWA acceptance, including offline and service-worker update tests.
8. Review privacy, security, attribution and licensing constraints.
9. Reconcile README, source register, architecture, validation plan, privacy notice, changelog and audit.
10. Obtain explicit release approval.
11. Create the annotated tag and GitHub Release from the approved commit.
12. Verify the release and deployment; run post-release smoke tests.

## 4. Required release gates

| Gate | Minimum evidence | Blocks release if |
|---|---|---|
| Clinical source integrity | Current source register and resolved discrepancies | Material discrepancy unresolved |
| Clinical workflow | Independent review and documented scenarios | Critical/high-severity clinical defect |
| Software verification | All required CI checks green on exact SHA | Required check failed or pending |
| Device acceptance | Browser, PWA, offline and update results recorded | Core workflow or update failure |
| Security/privacy | No exposed secrets/patient data; notices accurate | Material privacy/security issue |
| Documentation | Version, scope, limitations and status consistent | Contradictory release claims |
| Release operations | Correct SHA, tag plan and rollback ready | Wrong SHA or unapproved publication |

## 5. Tagging and publication

Only after approval:
- confirm the final commit on the intended release branch;
- ensure the changelog has a final version heading and release date;
- create an annotated tag matching the application version (for example, `v1.9.3`);
- create the GitHub Release from that exact tag;
- include user-facing highlights, compatibility notes, known limitations and a changelog link; and
- confirm the release page identifies the correct tag and commit.

**Current state:** v1.9.3 has already been published. The steps above are the controlled procedure for a future release; they do not imply that v1.9.3 remains a candidate.

## 6. Deployment and rollback

Because Pages deploys from `main`, merging the candidate to `main` triggers deployment independently of release publication.

If a material defect is found:
1. Triage severity and affected versions/devices.
2. Stop further promotion and communicate the issue.
3. Revert or deploy a known-good application commit through the Pages workflow.
4. Increment the service-worker cache generation when required to prevent stale/new shell mixing.
5. Verify online and offline recovery.
6. Publish a corrective release only after the controlled checks.
7. Record incident, root cause, impact and corrective/preventive actions.

A Pages rollback does not guarantee immediate replacement of every browser cache or social preview.

## 7. Release-note standard

Release notes state:
- version and release date;
- user-visible changes;
- clinical logic changes versus presentation/maintenance changes;
- compatibility or migration implications;
- known limitations; and
- whether calculations, thresholds or recommendations changed.

Never describe automated test success as proof of clinical safety or regulatory approval.
