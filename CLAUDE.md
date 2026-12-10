@AGENTS.md

## Claude Code notes

- Branch as `<type>/<short-name>` (for example `feat/post-reactions`). Never commit to `main`.
- Expo skills come from the enabled `expo` plugin (`.claude/settings.json`). This repo also has its own skills in `.claude/skills/`:
  - `verify-pr` gets a PR's lint/unit/integration checks to green.
  - `add-maestro-flow` writes or updates an E2E flow.
  - `supabase-types` regenerates `src/lib/database.types.ts`.
- `.agents/skills/` is vendored for other agent tools. Claude doesn't load it.
- To check a change in the running app, prefer a Release build plus Maestro (`npm run build:e2e:ios`, then `maestro test <flow>`) over Metro. See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md).
- Ask before running `supabase db reset`, anything against hosted Supabase projects, or EAS builds and submits.
