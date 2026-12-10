---
name: verify-pr
description: Run local checks, push, and drive the PR's Lint / Unit Tests / Integration Tests GitHub checks to green. Use before handing off any change or when a PR check fails.
---

# Verify a PR

PRs to `main` are gated on three workflows: **Lint** (`lint.yml`), **Unit Tests** (`unit-tests.yml`) and **Integration Tests** (`integration-tests.yml`). iOS E2E is not a gate, so don't wait on it.

## 1. Local checks (same commands as CI)

```bash
npm run lint -- --max-warnings 0
npm run typecheck
npm run test:ci
npm run test:integration:ci
```

Fix failures before pushing. Run a single test with `npx jest tests/lib/<file>.test.ts`.

## 2. Push and open or update the PR

Push the current branch (never `main`). If no PR exists yet, open one to `main` and end the description with the attribution line the session asks for.

## 3. Watch CI

```bash
gh pr checks <pr-number>                 # overview
gh run list --branch <branch>            # run ids
gh run watch <run-id>                    # block until done
gh run view <run-id> --log-failed        # failing step logs
```

Unit and integration are path-filtered (`src/`, `tests/`, `modules/`, package files, `tsconfig.json`, `jest.setup.ts`). Skipping them on a change to docs alone is expected.

## 4. Fix and repeat

Reproduce the failure locally, fix it, commit, push, and check again. You're done when all the gates that ran are green. Report the final `gh pr checks` output.
