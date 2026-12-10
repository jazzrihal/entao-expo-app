---
name: supabase-types
description: Regenerate src/lib/database.types.ts from the local Supabase schema after backend migrations change, then fix resulting type errors.
---

# Regenerate Supabase types

`src/lib/database.types.ts` is generated. Never edit it by hand (ESLint ignores it).

1. Make sure `../entao-supabase-backend` exists and is on the branch with the new migrations.
2. Make sure local Supabase is running: `supabase status --workdir ../entao-supabase-backend`. If it isn't, ask the user before starting it (`npm run dev:mac` or `supabase start` in the backend repo). Applying new migrations may need `supabase db reset`, so ask first.
3. Generate:
   ```bash
   npm run gen:types
   ```
4. Check the diff (`git diff src/lib/database.types.ts`). It should contain only the expected schema changes.
5. Run `npm run typecheck` and update `src/lib/*` and `src/queries/*` callers until it passes. Then run `npm run test:ci`.
