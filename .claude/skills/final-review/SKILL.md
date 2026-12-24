---
name: final-review
description: Final cleanup and hardening pass over the code changed in this session. Audits dead code, SOLID/DRY, security (OWASP Top 10), fraud, readability, and UI and copy quality, applies the confirmed fixes, then verifies with lint, types, build, and tests. Run once feature work is done.
disable-model-invocation: true
argument-hint: "[extra scope or focus]"
---

# Final cleanup and hardening pass

All feature work for this session is done. This pass reviews the code you implemented in this session. Do not add features or change observable behavior, except for confirmed security, UI, and copy fixes.

## Scope
Files created or modified in this session (from the conversation, `git status`, and `git diff`), plus the files that directly reference them. Do not refactor unrelated legacy code.

Extra scope or focus from the user (may be empty): $ARGUMENTS

## Phase 1: Audit (no code changes yet)
1. Trace every change end to end: entry point → service/handler → data layer → response and side effects.
2. Dead code: run the Find and Verify steps of `../dead-code/SKILL.md` (relative to this skill's directory).
3. SOLID and DRY: duplicated logic, functions with more than one responsibility, concrete dependencies where an abstraction already exists, leaky layers, magic strings and numbers, speculative abstractions. Also check:
   - Every component, endpoint, helper, and type this session added: search by purpose for an existing one that does the same job.
   - Every changed file, function, and class against the size limits in the code quality rule. Report files that were already past a limit and grew.
   - Changed components against `../../rules/team/components.md`, and changed endpoints and their client types against `../../rules/team/api-design.md`.
4. Security and fraud: go through `../security-audit/checklist.md` for the changed code.
5. Readability: unclear names, deep nesting, long functions, drift from project conventions.
6. UI and copy: if the change touches the interface or user-facing text, read `../../rules/team/ui-ux.md` and `../../rules/team/writing.md` and check the changed screens against them, "No AI-generated look" included. Judge the layout from screenshots at 360px and 1440px wide, not from the code alone; list any screen you couldn't open.
7. CI cost: if a workflow file changed, list every step, job, trigger, and schedule the user did not ask for, tests and lint included, and check the rest against the team CI cost rule.

Present the audit as one table:

| # | Item | Location (file:line) | Category | Severity | Proposed action |
|---|------|----------------------|----------|----------|-----------------|

Category: dead code, SOLID-DRY, security, fraud, readability, UI and copy, or CI cost. Severity: high, medium, or low.

Wait for confirmation before Phase 2, unless every item is low severity and none changes the UI or copy.

## Phase 2: Apply
1. Remove all confirmed dead code completely: no commented-out code, no "deprecated" markers, no TODOs.
2. Fix all high and medium security and fraud items, using existing project patterns (validators, guards, middleware, error types) instead of new ones.
3. Fix the confirmed UI and copy items with the project's design system, then take the screenshots again.
4. Remove the confirmed CI cost items from the workflow files.
5. Refactor for SOLID/DRY only where it removes duplication or clarifies responsibility. Keep functions small, names explicit, and dependencies injected.
6. Generalize as the code quality rule says: when two or more cases exist or are documented as coming next. Keep the public API minimal and typed.
7. Follow the existing code style, naming, folder structure, and lint rules. Don't add a library without stating why.
8. Commit as described in Commits below.

## Phase 3: Verify
1. Run lint, type check, build, and the full test suite. Fix anything you broke.
2. Add or update tests for the security fixes and refactored logic. Delete a test only when the code it covers was removed.
3. Confirm there is no behavior change: same inputs produce the same outputs and side effects, except where a security fix intentionally rejects invalid input or a confirmed UI or copy fix changes what is shown.

## Commits
Follow the team git rule. Dead code removals and SOLID/DRY cleanups are `refactor`, security, fraud, UI, and copy fixes are `fix`, and workflow changes are `ci`.

## Output
Keep it concise: tables and short bullets, one line per item, no repeated explanations. Skip sections with nothing to report.

1. What was removed (file and function list), what was refactored and why, which security, fraud, UI, and copy issues were fixed and how.
2. What you found but deliberately did not change, with the reason.
3. Remaining risks and recommendations for a follow-up task.
