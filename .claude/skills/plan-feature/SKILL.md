---
name: plan-feature
description: End-to-end analysis and an implementation plan for a new feature, redesign, or multi-file bug fix, before any code is written. Use when the user asks to analyze and plan ("e2e analiz et", "derinlemesine analiz", "implementasyon planı", "planla") or describes a feature that spans several layers.
argument-hint: "<feature or problem description>"
---

# Plan a feature

Task: $ARGUMENTS

Don't edit code while planning.

## 1. Understand
- Restate the goal and the value to the user in two or three sentences, and list your assumptions.
- Ask only the questions whose answers change the design.

## 2. Analyze end to end
- Find every layer the change touches: UI → state and API client → route or controller → service → data layer, schema, and security rules → background jobs, notifications, analytics, admin screens.
- Take a reuse inventory: for every component, hook, endpoint, service, type, and helper the feature needs, search by purpose for an existing one and decide whether to reuse it, extend it, or write a new one.
- Read the rules the design has to follow, relative to this skill's directory: `../../rules/team/components.md` for UI and `../../rules/team/api-design.md` for endpoints. They don't load on their own until a matching file is opened.
- Check the size of the files you plan to change. If one is past the limits in the code quality rule, plan the new code as its own module.
- If the feature has a user interface, read `../../rules/team/ui-ux.md` (relative to this skill's directory) and open the existing screens closest to it. That rule doesn't load on its own until a UI file is opened.
- For a bug, find the root cause with evidence (file:line) before planning a fix; don't plan around a symptom.

## 3. Present the plan
Keep it scannable: one or two lines per item, no prose paragraphs, and skip sections that don't apply.

- **Approach**: the chosen design. Mention a rejected alternative only when there is a real trade-off, in one line.
- **Reuse**: a table with one row per building block: need, what exists (file), decision (reuse, extend, or new), and the reason when it is new.
- **Structure**: the new and changed modules with one responsibility each, the component tree for UI, what is generic and which cases use it, and how the next case would be added.
- **Contract**: request, response, and error types, and events shared between API, UI, and other teams. This comes first in the steps, so the sides can work in parallel against it.
- **Steps**: in implementation order, each one testable on its own, with the files it touches.
- **Data**: schema, security rule, and migration changes, and backward compatibility.
- **UI/UX**: the existing screen the design follows, layout, states, mobile behavior, and the exact user-facing copy.
- **Security and fraud**: authorization, input validation, client-trusted values, rate limits, race conditions (see `../security-audit/checklist.md`, relative to this skill's directory).
- **CI/CD**: no workflow change by default. If the task needs one, give its run time, how often it triggers, and the minutes per month.
- **Edge cases and failure modes.**
- **Verification**: the tests to add and how you'll confirm it works.
- **Risks and open questions.**

## 4. Check the plan
Fix the plan before presenting it if any answer is yes:
- Does it add a component, endpoint, or helper that does the same job as an existing one?
- Does the same logic or markup appear in two steps?
- Does any module have two responsibilities, or grow a file that is already past the limits?
- Would adding the next similar case mean copying a file or adding a branch in several places?
- Is there an abstraction with a single use and no documented next one?

## 5. Stop
Wait for approval. Once approved, implement step by step, and verify and commit each step (at least one commit, following the team git rule) before starting the next.
