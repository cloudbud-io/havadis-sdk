---
name: setup-context-mode
description: Install or repair the context-mode plugin on this machine. Use when the user agrees to install it or asks to install or fix context-mode. Checks the Node version, installs the plugin for every project, and verifies it.
---

# Set up context-mode

context-mode is a local Claude Code plugin that keeps large tool output (logs, test runs, big files, fetched pages) out of the context window. The work runs in a local sandbox, the full output goes into a SQLite index under `~/.context-mode`, and the session gets only the part it asks for. Once installed, its hooks and instructions load on their own in every session.

It is third-party code that runs hooks in every project on the machine, so never install it without the user's yes. If they haven't given one in this session, ask first and say what it does in one sentence. Keep the setup short, then continue with the task the user asked for.

## Check
1. `claude plugin list`: if `context-mode@context-mode` is already enabled, the plugin is installed and this session started before it was. Don't reinstall; go to Verify.
2. `node -v` must be 24.15.0 or later. If it is older, stop and report the version and how Node is installed (`command -v node`, a version manager, Homebrew, or the nodejs.org package). Upgrading Node affects every project on the machine, so ask first, and upgrade with the method that installed it. If the user declines, carry on with the task without the plugin.

## Install
```bash
claude plugin marketplace add mksglu/context-mode
claude plugin install context-mode@context-mode
```

The default scope is `user`, so every project on the machine gets the plugin. Don't pass `--scope project` unless asked.

## Verify
- `claude plugin list` shows `context-mode@context-mode` as enabled.
- Sessions that were already open load the plugin after a restart. `claude --resume` keeps the conversation.
- In a restarted session, `/ctx-doctor` prints PASS or a fix command for each check. A "hook not seen yet" warning clears after the first tool call.

## Output
One line each: Node version, plugin version, the doctor result, and which sessions still need a restart.
