# GitHub Copilot instructions

Follow the repository rules in **AGENTS.md** at the project root. Treat it as the
single source of truth for stack, change discipline, scope control, verification,
stop-and-ask actions, security, code quality, and Git behavior.

Quick reminders:
- Make the smallest change; edit existing files before creating new ones.
- No new dependencies or abstractions without asking.
- Show real `pnpm lint` / `pnpm test` output before claiming a task is done.
- Never touch secrets, auth, payments, migrations, or run `git push` without approval.
