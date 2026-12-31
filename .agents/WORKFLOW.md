# WORKFLOW.md — how content gets onto hsinpa.github.io

How the User and Claude add content and refine it together. Page layout, content format and writing rules are in `PAGE_DESIGN.md` (§6 format, §7 writing); styling is in `UI_DESIGN.md`.

## 1. The loop

Work on one section at a time (one company, or one group of projects or posts), so a problem is caught early.

1. **Source.** The User gives material in any form: notes, a document, links, a rough `.md`. For older work, use the Notion portfolio and the old site's data in git (`git show e9044a6:dataset/<file>.json`). If they disagree, Notion is newer: use its text and images. Before drafting, open every image on the matching Notion page: redraw draw.io diagrams as Mermaid, and use or skip screenshots on purpose.
2. **Ask.** Before drafting, Claude asks for what the source lacks, above all numbers that show a result. Ask only what the User alone knows (facts, numbers, intent). A wording, caption or accuracy problem that the source or the image already settles, Claude fixes and reports.
3. **Draft.** Claude writes the real files under `app/content/`, never a separate draft, and lists open questions in the reply.
4. **Refine.** The User edits the files, or leaves short notes ("cut this", "too formal"). Claude re-reads the files before every change, keeps the User's wording, and changes only what the notes ask for.
5. **Keep what was learned.** Claude turns feedback into a lasting change (§3).
6. **Done** when the User says so. Claude updates §4, then the next section starts.

## 2. Drafting rules

- **Use only the source material.** Never invent a fact, number, title or date. Leave `TODO(user): …` in the file for anything missing, including images, and list it in the reply.
- **Flag, don't silently decide,** anything possibly sensitive: reasons for leaving, remarks about an employer, colleagues' unverified results, other people's preferences. Draft a neutral version and ask. Side project pages are the exception for the User's own story: they are personal, so tell a failure (e.g. a failed interview) plainly, without softening it.
- **Never publish** credentials or demo accounts.
- **Fix stale facts,** such as a "Present" end date for a job that ended.
- **Keep the User's voice.** Fix typos and grammar, but keep first-person tone and candid reflections. When the source states an opinion, stay close to the User's own sentences: don't turn it into numbered advice for the reader or add catchy phrases.

## 3. Where feedback goes

There is no decision log. Put each piece of feedback where the next agent will meet it:

| Feedback | Goes in |
|---|---|
| Applies to other pages too | The matching rule: §2 for process, `PAGE_DESIGN.md` for writing and layout, `UI_DESIGN.md` for style |
| Applies to one page | The page itself. Add a frontmatter comment only if a later agent might undo it |
| About a section not written yet | Its row in §4 |
| Private: reasons, doubts about a figure, remarks about people | Nowhere in the repo: every file here is public |

Replace the old rule instead of adding a second one, and write it once. Tell the User which rules changed, so a one-off remark doesn't become a rule by mistake.

## 4. Status

Unfinished sections, in working order:

| Section | Status | Notes |
|---|---|---|
| ViewSonic Infrastructure | Started | A mixed role: cloud work (firmware OTA, logger) first, then, from April 2026, mostly the IFP's Android launcher while still helping with infrastructure tasks. Mention the launcher in a line only; the User has no launcher work to show. All four pages are written: firmware OTA, the logger system, the PDF data handling for the sales chatbot (`pdf-data-handling.md`) and the agentic workflow (`agentic-workflow.md`) (the logger page covers the AWS side only: the code on the device was the Android team's; that page is about the data, with the chatbot only in the intro: the User didn't write the chatbot; the workflow page is about a process the User learned from the team, not one they designed). Say that ViewSonic teams were not tied to one product |
| ViewSonic Generative AI | Started | The team's main product makes class content that teachers use on the IFP during the lesson; frame the page around that. The AI features came free with ClassSwift as a selling point, not its core; don't present them as the main product. The only usage figure is the ver. 1 quiz traffic; there is no later number. The team page has one section per topic (quiz generator, chatbot as teacher, pull request agent, super resolution, tech sharing, others) and one card per Notion subpage, titled as on Notion for now; each card becomes a layer-3 page later. Tech sharing is one page (`tech-sharing.md`) with one `::part` per talk, oldest first. The pull request agent is the exception: one page (`pull-request-agent.md`) for both Notion subpages, in two `::part`s: background, then architecture (from the Notion page and the PR_AUTO repo; where they differ, the code wins). Quiz generator first; the User will add how the team built it. |
| ViewSonic UNIVERSE | Not started | Explain the platform build tool here: it reuses the plugin-folder idea from HTC and adds a pre-build check, so the switch happens at build time |
| Projects and hackathons (`/projects`) | Started | Four sections: tech sharing, tech demos, outsourcing projects, game jams and hackathons. Tech sharing has the agent harness (`agent-harness.md`, for engineers, HR and AI agents: it is about the concept of a harness, not how it is built in Rust) and ray tracing (`ray-tracing.md`, about writing a C++ tutorial in Rust, not about how ray tracing works; its pictures are renders of the repo's old commits, except the last). The stock price Transformer (`stock-transformer.md`), also in tech sharing, is drafted: it is about the User's design decisions, and its repo is public, the page matches its `main` branch, and its code stays as it is. Game jams are ported from the old site. Tech demos has the grass terrain, Origami AR (`origami-ar.md`, about how the User reverse engineered RakugakiAR's effect only by looking at the app; its repo is named PicKinetic AR), Katachi (`katachi.md`, written for HR: no code, keep it that way) and the generated tree (`tree-as-generation.md`; its Notion page is unfinished, so the repo is the source); the rest come later. Outsourcing has the Elysium Shell viewer (`elysium-shell.md`); the Expect Studio projects come later. The 3D video (`3d-video-from-depth.md`) is written; for its training section, the User's account (MobileNetV2 and V3, rotation, cropping and zooming) wins over the repo. The UNIVERSE grass terrain is written (`app/content/projects/grass-terrain.md`), and the UNIVERSE page links to it |
| Home timeline and Selected work | Inline in `home.tsx` | Move to the content files |

Links to pages that are not built yet are expected. Don't hide them or report them in reviews.
