# AGENTS.md — House Rules for AI Coding Agents

Canonical source of truth for every AI tool in this repo (Copilot, Cline, Gemini CLI).
When another instruction file disagrees with this one, AGENTS.md wins.

## Stack & Conventions
- Language: TypeScript (strict). Framework: Next.js (App Router). Styling: Tailwind CSS v4.
- Data/Auth/Storage: Supabase (Postgres + RLS). Package manager: pnpm.
- The data model is multi-tenant-ready (`vendor_id` + roles + RLS); the public marketplace is a later phase — do not build vendor onboarding now.
- Match existing patterns, file layout, naming, and import style before writing new code.
- Do NOT introduce a new library, framework, or pattern without asking first.

## Change Discipline (anti-over-engineering)
- Make the SMALLEST change that fully satisfies the task.
- Prefer editing existing files over creating new ones.
- No speculative abstractions. No helper/util/config until a second real use case exists.
- No dead code, no commented-out blocks, no "just in case" options.
- If a task requires >5 new files or a new dependency, STOP and confirm the plan with me first.

## Scope Control
- Only modify files relevant to the task. If you must touch something else, explain why BEFORE changing it.
- Never reformat or refactor unrelated code in the same change.
- Keep diffs reviewable. One concern per change.

## Verification (never claim "done" without proof)
- Before reporting a task complete, run and SHOW the output of: `pnpm lint` and `pnpm test`.
- If tests are missing for the changed behavior, write them first and run them.
- Never say "it works" or "should work" without evidence.

## Stop-and-Ask (require explicit approval)
- Database migrations or schema changes.
- Deleting files or removing public APIs.
- Anything touching authentication, authorization, or payments.
- Reading or writing `.env`, secrets, tokens, or credentials.
- Any `git push`, force-push, history rewrite, or branch deletion.
- Destructive shell commands (`rm -rf`, mass deletes, `curl | sh`).

## Security
- Never hardcode, log, or commit secrets. Never write secrets into source files.
- Never commit `.env*` (except `.env.example` with blank values).
- Validate and sanitize all external input; never trust user data.

## Code Quality
- Keep functions small and single-purpose. Prefer early returns over nesting.
- Handle errors explicitly; do not swallow exceptions silently.
- Types over `any`. Justify every `any`/`@ts-ignore` in a comment.
- Accessibility and responsive behavior are required for UI, not optional.

## Git
- Commit at every green state (lint + tests pass). Small commits = cheap undo.
- Work on a feature branch (`feat/…`, `fix/…`), never directly on `main` for multi-step work.
- Write clear commit messages: `type(scope): summary`. Do not commit on my behalf unless I ask.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
