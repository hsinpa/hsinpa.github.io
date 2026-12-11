---
name: partial-review
description: Review all unpushed work, or the folders and files the user names, and report the issues by priority. Fixes only what the user then chooses. Run only when the user types /partial-review or asks for a partial review.
---

# Partial review

Review, report, wait, then fix only what the user chose. The goal is good, not perfect.

If you are one of the reviewers started by this skill, follow your reviewer file instead.

**Git rules.** Only stage, and only in step 1. Never commit, amend, reset, stash, restore or push. The reviewed work stays staged and your fixes stay unstaged, so `git diff` shows them apart.

## 1. Collect the work

Use Bash, and run every command from the repo root. Never `cd` into a target, because the folder change carries over: use paths, e.g. `cat app/components/*`.

Stop and tell the user if a merge, rebase or cherry-pick is in progress.

Paths given → **target mode**: review everything inside them, changed or not, and nothing else. No path → **unpushed mode**. If a path is missing or outside the repo, stop and ask. Other text is an extra instruction, not a path.

**Unpushed mode**

1. Stop and tell the user if `HEAD` is detached.
2. `git fetch`. If it fails, go on and say so in the report.
3. `<base>` is the merge base of `HEAD` and the first of these that exists: `@{upstream}`, `origin/<branch>`, `origin/master`. Never use the remote tip itself. If there is no base, stop and ask.
4. Check `git status --porcelain -uall` for files that should not be staged (keys, `.env`, credentials, build output, large leftovers). Ask about any.
5. `git add -A`. The work to review is `git diff --cached <base>`, which includes the unpushed commits. If it is empty, say so and stop.

**Target mode**

1. List the files: `git ls-files -co --exclude-standard -- <targets>`. If there are none, say so and stop. Ask about untracked files that should not be staged, as above.
2. Without images, lockfile and build output, above 40 files or 4,000 lines: give the numbers, suggest smaller targets, and ask before going on.
3. `git add -A -- <targets>`

**Secret scan.** It prints places, never values.

```bash
node .agents/skills/partial-review/scripts/scan-secrets.mjs <base>         # unpushed mode
node .agents/skills/partial-review/scripts/scan-secrets.mjs -- <targets>   # target mode
```

Most hits are ordinary words; open the ones that could be real.

- **Real key, password or token:** stop and tell the user at once, with file and line, never the value. If it is already on the remote, it must also be replaced.
- **Ignored file still in `git ls-files`:** ask before going on.
- **Other private material only in old commits:** report it as High. Pushing would publish it; `/commit-code` replaces those commits.

## 2. Run the checks

Use the first row that matches any changed file (target mode: any target file). When unsure, use row 1.

| Files | Checks | UI reviewer |
|---|---|---|
| Can affect a page: `app/`, `public/`, dependencies, `vite.config.ts`, `react-router.config.ts` | `pnpm typecheck`, `SHOTS="..." pnpm visual` | yes |
| `visual/`, `playwright.config.ts` | `pnpm typecheck`, `SHOTS=home pnpm visual` | no |
| Other code or config, or `app/` changes that clearly can't reach a page (types, comments) | `pnpm typecheck`, `pnpm build` | no |
| Only docs and agent files | none | no |

**Row 1:** first read `references/screenshots.md` and choose `SHOTS` from it. Never run `pnpm visual` without `SHOTS`.

`pnpm visual` builds the site, clears `screenshots/`, saves the new ones and tests the lightbox, mobile menu and video player.

- **Type error, build error, failed test or `horizontal overflow`:** a High issue. Don't fix it, go on.
- **After a build error** the screenshots are out of date, so skip the UI reviewer.
- **A check can't run** (e.g. no browser): say what is missing and stop; don't install it.

**Then choose the size.** When unsure, use Normal.

- **Small:** a few changed lines (target mode: one short file) that affect one or two pages. Don't start the subagents.
- **Normal:** everything else, including one line in a component used on many pages.

## 3. Start the reviewers

**Small, or neither reviewer applies:** review the change yourself, using "What to look for" in the reviewer files that fit and only the design doc sections it touches. Then go to step 4.

**Otherwise,** start them in parallel as subagents and wait. Don't review, test or read code in the meantime. Don't pass a model. If the agent types are missing, stop and tell the user to restart Claude Code.

- **`partial-review-code`:** give it `<base>`. Skip it in unpushed mode if no `.ts`, `.tsx`, `.css`, `.md` or `package.json` outside `.agents/` changed.
- **`partial-review-ui`:** only if step 2 says so. Give it the `SHOTS` value and, for each page, what changed and in which section. Add changes that have no section of their own, such as `react-router.config.ts`, and any failed test.

Pass on any extra instruction. In target mode, give both the words "target mode" and the paths instead of `<base>`, and treat every target file as changed.

## 4. Evaluate the findings

You are the manager: the reviewers investigate, you decide. They have already checked their findings, so **decide from their evidence**. Don't repeat their checks, look for more problems or debug: your context is the most expensive place to do it.

1. Drop a finding if its evidence doesn't support it, or if it isn't worth the user's time.
2. Merge findings with the same cause.
3. Take **one quick look** (one file part, one screenshot or one short command) only if the finding would be High, or if two findings contradict each other. For an `unsure` one about behavior, that can be one script like the one in `references/ui-reviewer.md`.
4. An `unsure` finding that stays unproven: drop it, or if it would be High, report it as "not confirmed".
5. Set your own priority, whatever the reviewer said, using the priorities at the top of `references/reporting.md` (`head -n 7`; the rest is for the reviewers).

A failure with an unknown cause is ready to report. Say "cause unknown" and leave the cause for step 6.

Mark it **needs your decision**, with the options and your recommendation, if the fix changes a fact, the meaning of content or a dependency, deletes a feature or file, or has two reasonable versions with different results.

## 5. Report and wait

This is the only full report. Include only issues you accepted in step 4. Make it readable in under a minute and answerable in one line:

```markdown
**Checks:** passed. **Issues:** 1 high, 2 medium, 4 low. **Dropped:** 3.

1. **High: the lightbox stays open after changing page** (`app/components/Lightbox.tsx:42`)
   The next page is covered until the visitor closes it. Fix: close it when the route changes.
2. **Medium: ...**

**Suggestion:** fix 1 and 2. 3 can wait, because ...

Reply with numbers ("fix 1, 2"), "all", "show the rest" or "stop".
```

- At most 5 issues, most important first, but always every High one. List Low ones only if there is nothing else.
- Two short lines each: what goes wrong, then the fix. No code or reviewer output.
- Say if a fix also changes a design doc or a file outside the target, which checks or reviewers were skipped, and which affected pages were not in the sample.
- **Dropped** counts the reviewer findings you rejected in step 4, not the merged ones. For "show dropped", give one line each with the reason.
- No issues: say so, with the dropped count, and finish.

Then **end your turn**. Edit nothing before the user answers, not even a one-line fix, unless the command already said what to fix (e.g. `/partial-review fix the high ones`).

"All" means the listed issues. An issue chosen without picking an option means your recommendation.

## 6. Work through the issues with the user

Repeat this for each answer until the user stops or moves on:

1. **Before editing:** run `git diff --stat`. Unstaged edits you didn't make are the user's: keep them apart from yours. Read each file again.
2. **Fix** only the chosen issues, with the smallest change and no extra refactoring, following the design docs and the readability rules in `references/code-reviewer.md`.
   - **Readability issue:** splitting into well-named parts is the fix, even if the code gets longer. Behavior and rendered HTML stay the same.
   - **Unknown cause:** find it now.
   - **Bigger than reported:** ask first.
   - **Behavior bug:** also add a small test in `visual/interactions.spec.ts`, so later reviews catch it for free.
3. **Check:** run the step 2 checks for the files you fixed, choosing the row and sample again from the fixes. Read your diff and look at the affected screenshots, and correct any fix that doesn't work. Don't start the reviewers again.
4. **Reply** in a few lines: what was fixed (number and file), whether the checks passed, and which numbers are still open. Keep the same numbers throughout; a new problem gets the next one.

After the first fixes, add one line: the fixes are unstaged, so `git diff -- <fixed files>` shows them and `git add -- <fixed files>` accepts them. If the user wants to drop a fix, undo only your own edits.
