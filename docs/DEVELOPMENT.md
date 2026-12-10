# Developing Então

This guide is for people working on the app on a Mac. AI agents should read [AGENTS.md](../AGENTS.md), which covers conventions and the definition of done.

## Prerequisites

- macOS with Xcode and an iOS Simulator
- Node.js 22 (the version CI uses)
- Docker Desktop and the [Supabase CLI](https://supabase.com/docs/guides/cli)
- [Maestro](https://maestro.mobile.dev) for E2E tests
- The backend repo cloned next to this one, as `../entao-supabase-backend`

`npm run dev:mac` also expects `tmux`, `lazygit`, `nvim` and the Cursor `agent` CLI. It tells you if any are missing.

## First run

```bash
npm ci
cp .env.example .env        # fill in the keys; comments in the file explain each one
npm run dev:mac             # starts Docker, local Supabase and a tmux workspace
npm run ios                 # builds the dev client and opens the simulator
```

If you'd rather not use `dev:mac`, run `supabase start` in the backend repo and `npm start` here.

The app picks its Supabase project at startup (`src/lib/supabase-target.ts`):

- **Local**: dev builds and E2E builds (`EXPO_PUBLIC_SUPABASE_ENV=local`) use `EXPO_PUBLIC_SUPABASE_LOCAL_*`. On a physical device, set `EXPO_PUBLIC_SUPABASE_TUNNEL_URL` (for example an ngrok tunnel to port 54321).
- **Production**: release builds use `EXPO_PUBLIC_SUPABASE_URL` / `_PUBLISHABLE_KEY`.
- **Preview**: in a production build, signing in as `alice@example.com` offers a switch to the preview project, if `EXPO_PUBLIC_SUPABASE_PREVIEW_*` are set.

After schema changes in the backend, run `npm run gen:types` to regenerate `src/lib/database.types.ts`.

`ios/` and `android/` are generated and gitignored. After changing native config in `app.json`, or adding a module under `modules/`, regenerate them with `rm -rf ios android && npx expo prebuild`. If a native module comes back `null` at runtime, see the pod-install checklist in [AGENTS.md](../AGENTS.md#native-module-returns-null).

## Checks and tests

```bash
npm run lint                  # ESLint + Prettier
npm run typecheck             # tsc --noEmit
npm run test:ci               # unit tests (tests/**/*.test.ts)
npm run test:integration:ci   # React Native Testing Library (tests/**/*.test.tsx)
npm test                      # Jest in watch mode
```

A pre-commit hook runs lint-staged, which fixes and formats staged files.

### E2E with Maestro

Maestro has to exercise the embedded JS bundle, so test against a Release build, not a dev client running on Metro:

```bash
npm run build:e2e:ios                              # Release build against local Supabase
npm run test:e2e                                   # full suite on the booted simulator
maestro test .maestro/posts/create-post.yaml       # a single flow
```

Many flows change seed data, so run `supabase db reset` in the backend repo between full runs. Flows sign in as the seeded `alice@example.com` / `entao-local-dev`.

If `expo run:ios --configuration Release` tries to open the dev-client URL after install, check that `main.jsbundle` is in the build and that Maestro's `launchApp` starts the Release app.

## CI

Pull requests to `main` must pass **Lint**, **Unit Tests** and **Integration Tests**. The test workflows run only when `src/`, `tests/`, `modules/` or package files change.

**iOS E2E** runs weekly on `main` (Sunday 06:00 UTC) and on demand from **Actions → iOS E2E → Run workflow**. It compiles a Release build on `macos-26`, resets the dedicated hosted Supabase test project from the backend's migrations and seed, then runs the Maestro suite. It isn't a PR gate: fix E2E failures in a follow-up PR.

## Manual E2E checks

These flows aren't automated yet because their Maestro versions were flaky. Check them by hand before a release:

| Check                 | What to verify                                                            | Why it isn't automated                                                                                                                                                                                                      |
| --------------------- | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Delete own post**   | Profile → open your post → Delete → confirm → back on the grid without it | The alert's "Delete" shares its accessibility label with the toolbar trash button, so a second `tapOn: "Delete"` can hit the toolbar again. Fix with a relative tap (`below: "This cannot be undone."`) or a unique testID. |
| **Swipe to unfriend** | Friends list → swipe a friend → Remove → the row disappears               | Changes seed data. Use a friend no other flow depends on (Charlie, not Bob) and restore the friendship at the end.                                                                                                          |

[docs/plans/e2e-coverage-gaps.md](plans/e2e-coverage-gaps.md) is the plan to automate these.

### Known brittle spots in automated flows

- **Sign-in and password autofill.** On a fresh simulator, the password can land in the email field. Dismiss the keyboard by tapping the "Welcome back" title, not with `hideKeyboard`. `clearKeychain: true` prevents the Save Password sheet.
- **Sign-up strong password.** `autoComplete="new-password"` shows an iOS sheet that XCUITest can't see. Type one character, dismiss by tapping the "Create account" title, then type the real password.
- **Cold deep links while signed out** (`entao://post/{id}`, `entao://user/{username}`). If signed-out → sign-in stops landing on the target, look at how the root layout remembers the linking URL (`src/lib/post-sharing.ts`).
- **Pin badge.** Badge testIDs nested under a `Pressable` can disappear from the iOS accessibility tree. Pin and unpin from Profile if the Friends pager shows a stale control.
