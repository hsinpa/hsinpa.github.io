# WORKFLOW.md — how content gets onto hsinpa.github.io

How the User and Claude add content and refine it together. Page layout, content format and writing rules are in `PAGE_DESIGN.md` (§6 format, §7 writing); styling is in `UI_DESIGN.md`.

## 1. The loop

Work on one section at a time (one company, or one group of projects or posts), so a problem is caught early.

1. **Source.** The User gives material in any form: notes, a document, links, a rough `.md`. For older work, use `OLD_CONTENT.md`. If it disagrees with Notion, Notion is newer: use its text and images. `OLD_CONTENT.md` holds only text, so before drafting, open every image on the matching Notion page: redraw draw.io diagrams as Mermaid, and use or skip screenshots on purpose.
2. **Ask.** Before drafting, Claude asks for what the source lacks, above all numbers that show a result.
3. **Draft.** Claude writes the real files under `app/content/`, never a separate draft, and lists open questions in the reply.
4. **Refine.** The User edits the files, or leaves short notes ("cut this", "too formal"). Claude re-reads the files before every change, keeps the User's wording, and changes only what the notes ask for.
5. **Keep what was learned.** Claude turns feedback into a lasting change (§3).
6. **Done** when the User says so. Claude updates §4, then the next section starts.

## 2. Drafting rules

- **Use only the source material.** Never invent a fact, number, title or date. Leave `TODO(user): …` in the file for anything missing, including images, and list it in the reply.
- **Flag, don't silently decide,** anything possibly sensitive: reasons for leaving, remarks about an employer, colleagues' unverified results, other people's preferences. Draft a neutral version and ask.
- **Never publish** credentials or demo accounts.
- **Fix stale facts,** such as a "Present" end date for a job that ended.
- **Keep the User's voice.** Fix typos and grammar, but keep first-person tone and candid reflections.

## 3. Where feedback goes

There is no decision log. Put each piece of feedback where the next agent will meet it:

| Feedback | Goes in |
|---|---|
| Applies to other pages too | The matching rule: §2 for process, `PAGE_DESIGN.md` for writing and layout, `UI_DESIGN.md` for style |
| Applies to one page | The page itself. Add a frontmatter comment only if a later agent might undo it |
| About a section not written yet | Its row in §4 |
| Private: reasons, doubts about a figure, remarks about people | `OLD_CONTENT.md` Part C. It is gitignored; every other file here is public |

Replace the old rule instead of adding a second one, and write it once. Tell the User which rules changed, so a one-off remark doesn't become a rule by mistake.

## 4. Status

Unfinished sections, in working order:

| Section | Status | Notes |
|---|---|---|
| ViewSonic Infrastructure | Not started | A mixed role: cloud work (firmware OTA, logger) first, then, from April 2026, mostly the IFP's Android launcher while still helping with infrastructure tasks. Mention the launcher in a line only; the User has no launcher work to show. Never mention the reorg itself; say instead that ViewSonic teams were not tied to one product |
| ViewSonic Generative AI | Not started | The team's main product makes class content that teachers use on the IFP during the lesson; frame the page around that |
| ViewSonic UNIVERSE | Not started | Explain the platform build tool here: it reuses the plugin-folder idea from HTC and adds a pre-build check, so the switch happens at build time |
| Projects and hackathons (`/projects`) | Started | Three sections: tech demos, outsourcing projects, game jams and hackathons. Game jams are ported from the old site. Tech demos has only the grass terrain; the rest come later. "A real 3D video" (depth from RGB) goes here; the Viveport Video page already links to it. The UNIVERSE grass terrain is written (`app/content/projects/grass-terrain.md`), and the UNIVERSE page links to it |
| Home timeline and Selected work | Inline in `home.tsx` | Move to the content files |

Links to pages that are not built yet are expected. Don't hide them or report them in reviews.
