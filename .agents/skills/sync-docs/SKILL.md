---
name: sync-docs
description: Update the project's instruction docs (.agents/*.md, CLAUDE.md, README.md) to match code that the user edited directly. Run only when the user types /sync-docs or asks to sync the docs.
---

# Sync docs to code

**Run this only when the user types `/sync-docs` or asks to sync the docs.** If you are reading it as part of the start-of-task skill check, skip it. The command itself is registered in `.claude/skills/sync-docs/SKILL.md`, which points here.

The user edited the code directly. Bring the docs back in line with it.

**The code wins.** For this command, this overrides the "update the doc first, then the code" rule in `CLAUDE.md`. Never change code to match a doc.

Optional argument: `full` = check everything, ignoring the marker.

## Scope

May edit:

- `.agents/UI_DESIGN.md`: colors, typography, spacing, class strings, components
- `.agents/PAGE_DESIGN.md`: routes, page structure, layouts, content format, frontmatter
- `.agents/WORKFLOW.md`: content process, section status
- `CLAUDE.md`: project facts (stack, commands, paths)
- `README.md`: setup and commands
- `.agents/.docs-synced`: the marker (see step 2)

Never edit anything else, including `app/`, `public/`, config files and `.agents/skills/`. Markdown under `app/content/` is site content, not documentation: treat it as code.

## Steps

### 1. Require a clean working tree

Run `git status --porcelain`. If it prints anything, stop: list the files and ask the user to commit first. Don't commit, stash or discard anything yourself.

### 2. Find what to check

`.agents/.docs-synced` holds the hash of the last commit the docs were synced to.

- **Incremental:** if the marker exists and its hash is an ancestor of `HEAD` (`git merge-base --is-ancestor <hash> HEAD`), review `git log --oneline <hash>..HEAD` and `git diff <hash>..HEAD`, skipping `pnpm-lock.yaml` and binary files.
- **Full:** if the marker is missing or its hash is not an ancestor of `HEAD`, or the argument is `full`, compare every doc in scope with the current code.

If there are no new commits since the marker, say the docs are already synced and stop.

### 3. Compare

Read all the docs in scope in full, then read the current version of the changed code, not only the diff. Look for doc statements that are no longer true. A value often appears in more than one place, so search all the docs for it (e.g. a color is in the `UI_DESIGN.md` palette table and its `app.css` block; a class string is in `app/components/ui.ts` and the §4 tables).

Sort each mismatch:

- **Stale rule:** the code changed and the doc describes the old version. Update the doc.
- **New pattern:** the code adds a reusable style, component, route or frontmatter field the docs don't cover. Add it, briefly, where similar rules are.
- **Not built yet:** the doc describes planned work (e.g. pages or phases not implemented). This is not a mismatch. Leave it.
- **Needs user:** the change looks like a bug or a one-off, breaks a stated principle (e.g. accessibility, the 5-color palette), or contradicts a frontmatter comment that says why something is the way it is. Don't edit the doc for it; ask in step 5.

Bug fixes, refactors and wording changes that alter no rule need no doc change.

### 4. Edit the docs

- Make the smallest edit that makes the statement true. Keep the surrounding structure, wording and style.
- Describe the current state. Don't add changelog notes such as "changed from X to Y".
- Don't invent a reason for a change. If the old reason no longer fits and the new one is unknown, ask.
- Write the output of `git rev-parse HEAD` to `.agents/.docs-synced`, even if no doc needed an edit.

### 5. Report

Leave everything uncommitted so the user can review it with `git diff`. Reply with:

1. Docs updated: each file, what changed, and the code that caused it.
2. Questions: each "Needs user" item with the file and line, what the doc says, what the code does, and a recommendation. These won't come up in the next incremental run, so make them easy to answer now. Apply the answers to the docs; if the answer is that the code is wrong, fix it only when the user asks.
3. A reminder to commit the doc changes and the marker together.
