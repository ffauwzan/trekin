<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- UI-SKILLS:START -->
## UI Skills — design-engineering context

This project uses [`ui-skills`](https://ui-skills) as the routing layer for UI work.
Load the smallest useful context before touching UI; never load the whole catalog.

Protocol:
1. `npx ui-skills start` — routing rules (is it UI? pick 1 skill, max 3).
2. `npx ui-skills categories` — list topic groups.
3. `npx ui-skills list --category <topic>` — inspect candidates.
4. `npx ui-skills get <slug>` — print the full skill, then implement from it.

Stack-relevant picks (use only what the task needs):
- `ibelick/baseline-ui` — fast deslop pass: spacing, hierarchy, typography, small layout.
- `mengto/tailwindcss` — utility-first patterns for Tailwind v4.
- `vercel-labs/web-design-guidelines` — audit against the Web Interface Guidelines.
- `ibelick/fixing-accessibility` — ARIA, keyboard, focus, contrast, form errors.
- `vercel-labs/react-best-practices` — rendering, bundle, component architecture (React 19 + Next.js).
- `ibelick/create-design-md` — keep `design.md` evidence-based; modifies only the design doc.
- `emilkowalski/review-animations` — motion quality review.
- `iart-ai/accessible-animation` — tiered reduced-motion patterns.

Rules:
- Prefer 1 skill; use 2 only for two clear angles; 3 only for a broad review or redesign.
- Route by topic, then stack, then specificity; prefer the specific skill over the broad one.
- `design.md` is the source of truth for tokens and visual rules; build UI from the existing `src/components/ui` primitives and token-backed Tailwind utilities.
- Validate `design.md` after edits: `npx --yes --package @google/design.md designmd lint design.md` (expect 0 errors) and `npx --yes --package @google/design.md designmd export --format css-tailwind design.md` (all populated categories must emit).
- Re-apply findings with this project's token-backed utilities and `src/components/ui` primitives — never paste another project's palette or style.
<!-- UI-SKILLS:END -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
