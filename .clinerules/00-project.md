# Cline project rules

Follow the repository rules in **AGENTS.md** at the project root as the single
source of truth.

Operating mode for Cline (balanced autonomy):
- Read-only actions may be auto-approved. File writes and shell commands require my approval.
- Plan first for any task touching more than one file; wait for my go-ahead.
- Make the smallest diff; ask before adding dependencies, abstractions, migrations,
  touching auth/payments/secrets, or running anything destructive.
- Always run and show `pnpm lint` and `pnpm test` before marking a task complete.
- Never commit or push unless I explicitly ask.
