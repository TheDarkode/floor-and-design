# Prompt Cheatsheet (copy-paste)

Scope every prompt. `@`-mention only the files the agent needs. Start a new chat per task.

## Plan (Copilot Chat / Cline, use Claude)
> Read @AGENTS.md. I want to build <feature>. Do NOT write code yet.
> Produce: (1) goal, (2) files to change/create, (3) edge cases, (4) test plan,
> (5) risks. Ask me up to 3 questions if anything is ambiguous.

## Implement (Cline, use Sonnet)
> Implement <feature> following @AGENTS.md. Smallest diff only.
> Touch ONLY these files: <list>. Show me the plan first, then wait for approval.
> After editing, run `pnpm lint` and `pnpm test` and paste the real output.

## Refactor (Cline)
> Refactor <target> for <clarity/perf> with NO behavior change.
> Keep the public API identical. Show a before/after diff summary.
> Confirm tests still pass with output.

## Debug (Copilot Chat → Cline to apply)
> Bug: <symptom>. Expected: <x>. Actual: <y>. Repro: <steps>.
> Relevant files: @<file1> @<file2>.
> 1) List 3 plausible root causes ranked. 2) Propose the minimal fix. Do not edit yet.

## Test (Cline)
> Write tests for <behavior> using the existing test setup.
> Cover happy path + 2 edge cases + 1 failure case. Run them and show output.

## Review (Gemini CLI / Copilot on the diff)
> Review this diff like a senior engineer. Flag: bugs, security issues, over-engineering,
> missing tests, scope creep. Be blunt. List issues by severity. Don't rewrite unless asked.

## Commit (you, not the agent)
> Summarize this diff as a conventional commit message: `type(scope): summary`.
```
git add -A ; git commit -m "<message>"
```

## Repo snapshot (Gemini CLI, free)
```
gemini "Give me a 10-line architecture overview of this repo and the top 3 risks."
```
