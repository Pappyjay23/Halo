<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Tailwind CSS conventions

- Resolve **every** Tailwind CSS `suggestCanonicalClasses` diagnostic before
  considering a change complete. Treat them as errors, not warnings.
- Write canonical Tailwind v4 utilities:
  - `bg-linear-to-r` (not `bg-gradient-to-r`)
  - `shrink-0` / `grow` (not `flex-shrink-0` / `flex-grow`)
  - `bg-white/5` (not `bg-white/[0.05]`), `border-white/9` (not `border-white/[0.09]`)
  - spacing/size scale values where they exist: `w-0.5` not `w-[2px]`,
    `h-px` not `h-[1px]`, `gap-0.5` not `gap-[2px]`, `w-150` not `w-[600px]`,
    `max-w-88` not `max-w-[22rem]`, `-left-7.5` not `left-[-30px]`
  - bare z-index values: `z-2` not `z-[2]`, `z-10` not `z-[10]`
  - important modifier at the end: `bg-transparent!` not `!bg-transparent`
- Run `pnpm lint:tailwind` before committing. The script canonicalises every
  class discovered in `src/` through Tailwind's own `canonicalizeCandidates`
  API and fails on any suggestion; CI runs it alongside lint, typecheck and
  build.
- In plain CSS (e.g. `globals.css`), keep raw declarations/properties as-is —
  canonical-class rules apply to Tailwind utilities in markup and TS strings.
