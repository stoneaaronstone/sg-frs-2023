# Branching and production hotfix workflow

**Status:** current repository workflow  
**Production branch:** `main`  
**Development branch:** `beta`  
**Production maintenance branch:** `maintenance`

## Branch responsibilities

- `main` is the deployed production source. Do not push directly.
- `beta` is the integration branch for the next application changes. It may contain unfinished work and must not be used as the base for an urgent production hotfix.
- `maintenance` tracks the current production baseline and is reserved for production corrections that must be isolated from ongoing beta development.

The `maintenance` branch must be kept aligned with `main` after each production promotion. It must never be advanced by merging `beta` into it.

## Normal development

1. Create a feature or fix branch from `beta`.
2. Open a pull request into `beta`; run the applicable regression, browser and preview checks.
3. Promote `beta` to `main` through a pull request using a merge commit.
4. After promotion, fast-forward `maintenance` to the new `main` commit so both represent the same production baseline.

## Production hotfix

1. Start a short-lived hotfix branch from the current `maintenance` head.
2. Make only the production correction and relevant regression tests; do not bring in unrelated beta work.
3. Open a pull request from the hotfix branch into `maintenance`. Use the normal PR checks and squash the hotfix into `maintenance`.
4. Open a separate pull request from `maintenance` into `main`; use a merge commit. The production-source workflow permits only the repository's own `beta` or `maintenance` branch to target `main`.
5. Once the production promotion is complete, fast-forward `maintenance` to the resulting `main` merge commit.
6. Back-port the hotfix to `beta` (prefer a focused PR or cherry-pick of the hotfix change) and verify it there before the next beta promotion.

Do not promote a stale `maintenance` branch: sync it to `main` after every promotion. Do not promote `beta` while a production hotfix remains unbackported.

## Protection and checks

Protect `main`, `beta` and `maintenance` against direct pushes. Require pull requests and the repository's applicable automated checks. Keep `maintenance` protected with the same baseline protections as the production branch.

The workflow `.github/workflows/enforce-beta-to-main.yml` is a second guardrail: it rejects PRs to `main` unless the head is the repository's own `beta` or `maintenance` branch. It does not replace branch protection or required status checks.

## Important limitation

A branch name or workflow rule alone does not enforce protection against direct pushes. Confirm the GitHub branch protection/ruleset configuration for `maintenance` in repository settings.
