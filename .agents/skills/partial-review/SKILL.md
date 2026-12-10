---
name: partial-review
description: Review all unpushed work with a code reviewer and a UI reviewer, fix what matters, and report the rest. Run only when the user types /partial-review or asks for a partial review.
---

# Partial review

**Run this only when the user types `/partial-review` or asks for it.** If you are reading it as part of the start-of-task skill check, skip it. If you are one of the reviewers started by this skill, follow your own reviewer file instead. The command itself is registered in `.claude/skills/partial-review/SKILL.md`, which points here.

Review everything that is not pushed yet, fix what matters, and stop. The goal is good, not perfect.

**Git rules.** Step 1 is the only step that changes git state. After it, never stage, commit, amend, stash, restore or push: the user's work stays staged and your fixes stay unstaged, so `git diff` shows only the fixes. Committing is a separate job.

## Steps

### 1. Collect the unpushed work

Use Bash for these commands (PowerShell needs quotes around `@{upstream}`).

1. Stop and tell the user if `HEAD` is detached or a merge, rebase or cherry-pick is in progress.
2. Run `git fetch`. If it fails, continue with the remote refs you have and say so in the report.
3. Find the base, the commit where this branch leaves the remote:
   - the branch has an upstream: `git merge-base HEAD @{upstream}`
   - it has none, but `origin/<branch>` exists (it was pushed without `-u`): `git merge-base HEAD origin/<branch>`
   - neither: `git merge-base HEAD origin/master`

   Always use the merge base, never the tip of the remote branch: newer remote work would otherwise show up as deleted. If there is no base, stop and ask.
4. Run `git status --porcelain -uall` and look for files that should not be staged: keys, `.env` files, credentials, build output, large leftovers. Ask the user about any before going on.
5. If there are unpushed commits (`git log <base>..HEAD` is not empty):
   - note their hashes and messages for the report
   - check their history for private material, because a file deleted in a later commit is still in the earlier one. The first command lists ignored files that were committed, the second lists commits and files that may hold secrets, without the values:

     ```bash
     git log --diff-filter=A --name-only --format= <base>..HEAD | sort -u | git check-ignore --no-index --stdin
     git log --diff-filter=d --name-only --format='commit %h' -i -G'passw(or)?d|secret|api[_-]?key|token|private key|AKIA[0-9A-Z]{16}|gh[pousr]_[0-9A-Za-z]{20}|sk-[0-9A-Za-z_-]{20}' <base>..HEAD -- ':!pnpm-lock.yaml'
     ```

     If `git ls-files` still lists an ignored file, ask the user before going on. If the private material is only in the old commits, the reset below drops it from the branch: go on, and warn about it in the report.
   - save a backup: `git update-ref refs/backup/partial-review HEAD`
   - `git reset --soft <base>`

   If there are none, skip this, so an earlier backup is not overwritten.
6. `git add -A`.

If nothing is staged, say there is nothing to review and stop.

Then scan every staged text file for secrets. The reviewers skip `.agents/` and most file types, so this is the only check those get. It prints file and line, not the value:

```bash
git grep --cached -nIiE "passw(or)?d|secret|api[_-]?key|token|private key|AKIA[0-9A-Z]{16}|gh[pousr]_[0-9A-Za-z]{20}|sk-[0-9A-Za-z_-]{20}" -- ':!pnpm-lock.yaml' | cut -d: -f1,2
```

Most hits are ordinary words. Look at the ones that could be real and handle a real one as described under **Secrets** in step 4.

### 2. Run the checks

Run `pnpm typecheck`, then `pnpm visual` (it builds the site, then saves screenshots).

- Type or build errors: fix them before starting the reviewers.
- `horizontal overflow` failures: the screenshots are still saved. Treat each one as a must-fix finding and go on.
- The checks cannot run (e.g. no browser installed): tell the user what is missing and stop. Don't install it yourself.

### 3. Start the reviewers

Start both in parallel as subagents, and wait for both. They only report; you make every edit. Their model and tools are set in `.claude/agents/`, so don't pass a model yourself.

- **Code reviewer:** agent type `partial-review-code`. It follows `.agents/skills/partial-review/references/code-reviewer.md`. Skip it if only files it does not read were changed.
- **UI reviewer:** agent type `partial-review-ui`. It follows `.agents/skills/partial-review/references/ui-reviewer.md`. Give it only the pages the changes affect, and for each page what changed and in which section, so it opens only the related screenshots:
  - a content file or its images: that page, plus any page that shows its summary or card
  - a route file: the pages it renders; if there are several, the one or two that use the changed part most
  - a component: one page of each layout that uses it
  - `app/app.css`, `app/root.tsx` or a change to most of the site: one page of each layout (home, one company, one project)

  Skip this reviewer if nothing that changes how a page looks was touched; page content and images count as visual.

If these agent types are not available, stop and tell the user to restart Claude Code, which loads them.

### 4. Judge the findings

Open the code or screenshot behind each finding and confirm it is real. Drop the ones that are wrong, and any about something the design docs, `WORKFLOW.md` or a frontmatter comment says is intended. Sort the rest:

- **Must fix:** a bug, sensitive data, a broken layout, unreadable text, a clear violation of `UI_DESIGN.md` or `PAGE_DESIGN.md`, or code a new reader could not follow.
- **Ask user:** you cannot decide it alone. Always ask before changing a fact or the meaning of site content, or a dependency; before deleting a feature or file; and when two reasonable fixes lead to different results.
- **Minor:** everything else. Report it, don't fix it.

**Secrets:** if a real key, password or token is found, stop and tell the user at once. Give the file and line, never the value. If it is already on the remote, say it must be replaced, because removing it from the files is not enough.

### 5. Fix

- Make the smallest change that solves each must-fix item. No new abstractions, options or refactoring beyond the finding.
- Follow the design docs, as for any other change. If a fix makes a design doc out of date, update the doc without asking and list it in the report.
- Ask the "Ask user" questions together, each with a recommendation. If the user cannot be asked, leave those items unchanged and list them in the report.

### 6. Check the fixes

If you changed anything, run step 2 again. Then read `git diff` and any new files, and look at the affected screenshots yourself, to confirm that each fix solves its finding and breaks nothing. Correct a fix that doesn't, and run step 2 again.

Don't start the reviewers a second time. Report anything still open.

### 7. Report

Keep it short:

1. **Result:** whether the last type check, build and screenshots passed.
2. **Fixed:** each change with file and line, and why. List new files separately, since `git restore .` does not remove them.
3. **Left for the user:** minor issues and open questions, each with a recommendation, so the user can pick which to do.
4. **Git state:** the user's work is staged and the fixes are unstaged. `git diff` shows the fixes; `git add -A` accepts them; `git restore .` drops them. If step 1 reset any commits, list their old messages and say that `git reset --soft refs/backup/partial-review` brings them back. If step 1 found private material in them, name the files and warn that restoring and pushing those commits would publish it.
