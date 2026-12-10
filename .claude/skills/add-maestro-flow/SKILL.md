---
name: add-maestro-flow
description: Write or update an iOS Maestro E2E flow under .maestro/ for a user-visible change, wire it into config.yaml, and run it locally against a Release build.
---

# Add or update a Maestro flow

Read `.maestro/config.yaml` and a nearby flow in the same feature folder (`auth/`, `friends/`, `moments/`, `posts/`, `profile/`) first, and copy its style.

## Template

```yaml
appId: com.jazzrihal.entao
env:
  E2E_EMAIL: ${E2E_EMAIL || "alice@example.com"}
  E2E_PASSWORD: ${E2E_PASSWORD || "entao-local-dev"}
---
- runFlow:
    file: ../auth/sign-in.yaml # ends on Profile with "Settings" visible
    env:
      E2E_EMAIL: ${E2E_EMAIL}
      E2E_PASSWORD: ${E2E_PASSWORD}
- tapOn: "Friends"
- tapOn:
    id: "some-test-id"
- assertVisible:
    id: "some-other-test-id"
```

## Rules

- **Selectors.** Prefer `id:` (the component's `testID`). Add a `testID` in the component if it's missing. Use text only when it's unique on screen, and a relative selector (`below:`) for alert buttons that share labels with toolbar buttons.
- **Waits.** Use `extendedWaitUntil` with a timeout for anything that loads from the network. CI runners are slower than local machines.
- **Other users.** To act as another seeded user (bob, charlie, diana, eve; password `entao-local-dev`), hardcode their email in the `runFlow` env instead of relying on `E2E_EMAIL`, which CI overrides.
- **Seed state.** A flow that changes data must restore it at the end (see `friends/pin-badge.yaml`, `moments/save-recall-delete.yaml`). Don't change data that other flows depend on, such as the Alice↔Bob friendship.
- **Order.** Add the flow's name (filename without `.yaml`) to `executionOrder.flowsOrder` in `.maestro/config.yaml`. Never list Android-only flows there (tag them `android`).
- **Requirements.** If behavior changed, update `docs/SRS.md`.

## Run locally (macOS)

```bash
# backend repo: supabase start && supabase db reset
npm run build:e2e:ios                         # Release build, local Supabase
maestro test .maestro/<folder>/<flow>.yaml    # one flow
npm run test:e2e                              # full suite, before calling it done
```

Ask the user before running `supabase db reset`. If a flow is flaky, check the "Known brittle spots" section in `docs/DEVELOPMENT.md`.
