---
name: commit-code
description: Regroup all unpushed work (unpushed commits, staged, unstaged and untracked files) into a few clear commits by role. Run only when the user types /commit-code or asks to commit or regroup the unpushed work.
---

# Commit code

**Run this only when the user types `/commit-code` or asks for it.** If you are reading it as part of the start-of-task skill check, skip it. The command itself is registered in `.claude/skills/commit-code/SKILL.md`, which points here.

Take everything that is not pushed yet and commit it again as a few commits, each with one role. Rough grouping is fine: the goal is a history that is easy to read, not a perfect one.

Optional argument: `fine` = one commit per task. The default is rough, usually 2 to 6 commits.

**Git rules.** Only regroup: never edit, delete or discard a file. Never rewrite a pushed commit, never push, never use `--no-verify`.

## Steps

Use Bash for these commands (PowerShell needs quotes around `@{upstream}`). Run them from the repo root.

### 1. Find the unpushed work

1. Stop and tell the user if `HEAD` is detached or a merge, rebase or cherry-pick is in progress.
2. Run `git fetch`. If it fails, continue with the remote refs you have and say so in the report.
3. Find the base, the commit where this branch leaves the remote:
   - the branch has an upstream: `git merge-base HEAD @{upstream}`
   - it has none, but `origin/<branch>` exists: `git merge-base HEAD origin/<branch>`
   - neither: `git merge-base HEAD origin/master`

   If there is no base, stop and ask.
4. Look at `git log --oneline <base>..HEAD` and `git status --short -uall`. If both are empty, say there is nothing to commit and stop.
5. Stop and ask before rewriting if the unpushed commits are not plain local work:
   - `git rev-list --count <base>..HEAD` and `git rev-list --count HEAD --not --remotes` differ: some are already pushed on another branch
   - `git log --merges --oneline <base>..HEAD` prints anything: regrouping would flatten the merge

### 2. Stage everything and check it

1. `git add -A`
2. Look through `git diff --cached --stat <base>` for files that should not be committed: keys, `.env` files, credentials, build output, large leftovers. This is a public repo.
3. List the changed files that may hold secrets, without printing the values:

   ```bash
   git diff --cached --name-only --diff-filter=d -i -G'passw(or)?d|secret|api[_-]?key|token|private key|AKIA[0-9A-Z]{16}|gh[pousr]_[0-9A-Za-z]{20}|sk-[0-9A-Za-z_-]{20}' <base> -- ':!pnpm-lock.yaml'
   ```

   Most hits are ordinary words. Look only at the ones that could be real.
4. If a file is doubtful, ask the user. Leave a file out with `git reset -q <base> -- <path>`; it stays on disk, uncommitted.

### 3. Back up

Save the old commits and all the staged work in one ref:

```bash
git update-ref refs/backup/commit-code "$(git commit-tree "$(git write-tree)" -p HEAD -m 'Backup before commit-code')"
```

This replaces the backup of the previous run. It is local and a normal push does not include it.

### 4. Plan the groups

Read the old commit messages and the text diffs (`git diff --cached <base>`), skipping `pnpm-lock.yaml` and binary files. Group by what the change is for. When that is not obvious, use these roles, in this order, and skip the empty ones:

| Role | Typical paths |
|---|---|
| Project setup | `package.json` with `pnpm-lock.yaml`, config files, `.gitignore`, `Dockerfile.visual`, `visual/`, `README.md` |
| Agent docs and skills | `CLAUDE.md`, `.agents/`, `.claude/` |
| App code and styling | `app/` except `app/content/`, general files in `public/` |
| Content | `app/content/` with its images in `public/images/` |

- Each file goes into one commit. Don't split a file by hunks, even with `fine`; put it where most of its change belongs.
- Keep together what only makes sense together, e.g. a new component and the route that uses it, or a removed page and its deleted images.
- If one role holds unrelated tasks (e.g. a bug fix and a new page), make a commit for each.
- If everything is one task, make one commit. Don't split to reach a number.

Show the plan as a short list of titles and paths, then go on. Don't wait for approval: nothing is pushed and the backup can undo it.

### 5. Commit

1. `git reset -q <base>`. This moves the branch back and unstages everything; the files on disk don't change.
2. For each group, run `git add -A -- <paths>` (it also stages deletions), then `git commit`. Always give explicit paths, so that left-out files stay out. For a moved file, give both the old and the new path.

Message: a short imperative title (e.g. "Add project image gallery"), then a blank line and a few bullets when the title doesn't say it all. Describe the final result, not the steps in the old commits. End with the attribution line the session requires.

If a commit hook fails, stop and report it.

### 6. Verify

- `git diff --stat refs/backup/commit-code HEAD` must print nothing, except files you left out in step 2 that an old commit contained. Commit anything missing in the right group.
- `git status --short` must show only the files you left out.

### 7. Report

Keep it short:

1. `git log --oneline <base>..HEAD`
2. Files left out, and why.
3. How to undo: `git reset --soft refs/backup/commit-code^` brings the old commits back, with everything else staged.
4. Only when it applies:
   - the branch is behind its remote, so it needs a rebase or merge before pushing
   - the hash in `.agents/.docs-synced` is one of the replaced commits, so the next `/sync-docs` checks everything
   - an old commit held private material: the new commits don't, but the backup still does, so don't push it

Leave the push to the user.
