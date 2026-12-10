# CLAUDE.md

## Skills

Project skills live in `.agents/skills/<skill-name>/SKILL.md`, and new skills are added over time.

- At the start of every task, list `.agents/skills/` and read only the `name` and `description` at the top of each `SKILL.md`, e.g. `head -n 5 .agents/skills/*/SKILL.md`. Don't rely on a remembered list.
- Read the full `SKILL.md` only when its description matches the task, then follow it. Load files from its `references/` only when the skill says they apply to the task.

## Design docs

- Before any UI work (styling, colors, typography, Tailwind classes, components), read `.agents/UI_DESIGN.md` and follow it.
- Before adding or changing a page, route, layout or page content (including Markdown under `app/content/`), read `.agents/PAGE_DESIGN.md` and follow it.
- Before adding, drafting or revising content, read `.agents/WORKFLOW.md` and follow it.
- If a task touches more than one of these, read all of them. If a change needs a style or layout these files don't cover, update the doc first, then the code.

## Project

- Personal portfolio for hsinpa.github.io: React Router 8 (Framework Mode), React 19, Vite, Tailwind 4, TypeScript.
- Package manager: **pnpm** (`pnpm dev`, `pnpm build`, `pnpm typecheck`).
- Old portfolio content (old GitHub site + Notion) is archived in `OLD_CONTENT.md`. Use it as the content source instead of re-fetching the websites.
