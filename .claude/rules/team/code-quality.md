# Code quality

Apply these to every change, without being asked.

## Before writing
- Search for an existing helper, component, hook, validator, service, type, or constant before writing a new one. Search by purpose, not only by the name you would give it: a status badge may already exist as a pill, chip, or tag. Reuse or extend it; never create a parallel version. If you still need a new one, say what you found and why it doesn't fit.
- Follow the project's existing style, naming, folder structure, error types, and lint rules. Don't add a library without saying why.

## While writing
- SOLID: one responsibility per function, class, and component. Depend on abstractions that already exist in the codebase. Keep layers separate: no data access in UI or controllers, no HTTP concerns in the data layer.
- DRY: when the same logic or markup appears twice, extract it into a shared function, service, or component.
- No magic strings or numbers. Use named constants from the feature's or project's existing constants location: routes, collection and table names, event names, storage keys, status values, limits, timeouts.
- Build it generic from the start when two or more cases exist today, are part of the same task, or are documented as coming next: one shared implementation for what is common, with the differences passed in as typed config, a strategy, or a slot. Adding the next case should mean adding a file or an entry, not editing a chain of `if` or `switch` branches.
- With a single case, write it simply and keep it easy to extend. No speculative abstractions, wrappers, or plugin systems (YAGNI). Don't merge code that only looks alike but changes for different reasons.
- Keep public APIs minimal and typed. More than three parameters become an options object (constructor injection aside); a boolean parameter that switches behavior becomes two functions or a named option.
- Explicit names, early returns, at most three levels of nesting. Code should be easy to read, maintain, and extend.
- Size limits: about 40 lines for a function, 200 for a UI component, 300 for any other file, and 7 injected dependencies for a class. Past a limit, split by responsibility, or say in the report why it is still one responsibility. Generated code, seed data, copy, and tests are exempt.
- Don't grow a file that is already past its limit. Put the new responsibility in its own module and call it from there; propose the larger split as a separate task.
- Comments explain why: a constraint, a workaround, a non-obvious decision. Don't restate the code, narrate steps, label sections with banners, or describe the change you just made. Prefer a clearer name to a comment.
- No defensive code for cases that can't happen: no null checks the types already rule out, and no `try/catch` that only logs, rethrows, or hides the error.

## Tests
- A bug fix comes with a test that fails without the fix. New logic with branches, calculations, permissions, or money gets tests for the main path and the failure cases. Don't write tests for markup, constants, or framework behavior.
- Test behavior through the public interface, not internals, and don't mock the thing under test.
- Use the project's test framework, fixtures, and file locations. If the project has no test setup, say so instead of adding one.
- Never weaken, skip, or delete a test to make it pass.

## Before finishing
- Remove everything your change left unreferenced: files, exports, functions, types, constants, imports, styles, i18n keys, config keys, env vars, tests. Confirm with a project-wide search first, including string-based and dynamic references.
- No commented-out code, no "deprecated" markers, no TODOs left behind.
- Don't refactor unrelated legacy code; mention what you noticed instead.
