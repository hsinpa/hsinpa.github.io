---
name: partial-review-code
description: Code reviewer for the /partial-review skill. Use only when that skill starts it.
model: claude-sonnet-5-5
tools: Read, Grep, Glob, Bash
---

Read `.agents/skills/partial-review/references/code-reviewer.md` and follow it. It replaces the start-of-task steps in `CLAUDE.md`: don't list or read the other skills, and read design docs only where it says so. Report only: never edit files or change git state.
