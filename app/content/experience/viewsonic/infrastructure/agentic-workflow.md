---
title: "ViewSonic agentic workflow: postmortem"
summary: How the launcher team worked with AI agents, from code review to a knowledge base that points them to the right code, and the problems I still see in it.
period: Apr – Aug 2026
role: Senior Software Engineer
tags: [Claude Code]
# A write-up that shares a method: the TL;DR lists takeaways, not Problem / What I did / Result (PAGE_DESIGN.md §3).
# The User didn't design this workflow: keep that clear, and keep the open problems as opinions, not solutions.
# Two parts, kept apart (the User's call, Dec 2026): Part 1 is only what the team does, Part 2 only what the User thinks of it.
# Two prompts are shown on purpose (the User's call, Dec 2026), shortened; the knowledge base one is translated from Chinese.
# Left out on purpose: the PR template and the product's own module names.
tldr:
  - "Let an agent review the code before a person does. It catches basic security issues and bad habits, but someone has to decide when the review is good enough."
  - "Give agents a short index of the codebase, not one huge instruction file. They read only what the task needs."
  - "Agents write code faster than people can review it. Human review became the bottleneck, and we hadn't solved that."
---

::part{title="How the team works" lead="The workflow as the team runs it: code review, planning and a knowledge base."}

### What it is

The team behind the Android launcher used AI agents from the first day of the project. I joined it in April 2026. I didn't design this workflow; I learned it from the team.

It has three parts: an agent that reviews every pull request, a planning step before any large change, and a knowledge base that explains the code to the agents. The team used Claude Code, but the same workflow would work with any AI coding tool.

### Code review

Every change is reviewed by an agent twice, with the same command, `review-pr`. It reads the change, loads the team's review rules and the matching pages of the knowledge base, then lists what it found.

```mermaid
flowchart TB
  L["<b>Developer's machine</b><br/>Agent review, linters"] -- "Passed" --> P["Pull request"]
  P --> R["<b>Office machine</b><br/>Same agent review"]
  R --> A["Agent approves"]
  R --> H["Teammate approves"]
  A --> M["A person merges"]
  H --> M
```

- **On the developer's machine.** A second command, `create-pr`, runs the review and the linters, squashes the commits into one, and opens the pull request from a template. The result shows in the terminal, so you can fix problems before anyone else sees them.
- **On GitHub.** The new pull request starts the review again, and this time the agent approves it or asks for changes. It runs on at least four machines in our office instead of GitHub's own, to save cost.

This is the prompt that starts the review on GitHub, shortened:

```txt
/review-pr

The command detects that it runs on GitHub, does the review, and
writes the output to /tmp/review-output.md. It will NOT post a comment.

Final action: post ONE pull request review, with the full output as its body.

Choose the verdict from the "Ready to merge:" line at the bottom:
- Yes (no Critical, no Important issues)   → --approve
- With fixes, or No                        → --request-changes
```

A teammate, never the author, still has to approve. If the change touches the UI, it needs screenshots before they start.

### Planning before code

For anything bigger than a small fix, the team uses OpenSpec, a tool that makes the agent write a plan before any code:

1. **Plan.** Go back and forth with the agent until you are happy with the plan.
2. **Build.** The agent writes the code and its tests from the plan, and the results are checked.
3. **Archive.** The plan moves to an archive, as a history of what was built, and the pull request is opened.

### The knowledge base

Agents don't always look at the archived plans, so the team describes the architecture in a separate knowledge base: a folder of Markdown files in the repo. The agent opens it one level at a time:

```txt
docs/knowledge-base/
├── README.md     # How to read and update these files
├── INDEX.md      # Level 1: one line per topic, always read first
├── modules/      # Level 2: a short summary of each module
├── domains/      # Level 2: topics across modules, such as networking
├── guides/       # Level 3: full guides, such as how to build
└── testing/      # Level 3: how to test
```

The `README.md` in the same folder is the prompt that tells agents how to read these files and keep them up to date. Shortened and translated from Chinese:

```txt
## Progressive disclosure
Open one level at a time. Don't read everything at once.
1. INDEX.md: one line per topic. Read it at the start of every task.
   Under 50 lines.
2. Summaries: open only the files related to the task.
   Under 200 lines each.
3. Source code and full guides: only when needed.

## Summary file format
Every summary starts with:
  title: <topic>
  updated: <YYYY-MM-DD>
  key-sources:
    - <the main files or folders for this topic>

Point to code by path and class or function name, not by line number.
Line numbers change with every commit.

## Updates
- /knowledge-base-update checks if the key-sources have changed since
  the summary's own last commit. If so, review and update the summary.
- /create-pr must run this check before it opens a pull request.
- For a new topic, add a file and one line in INDEX.md.
```

`key-sources` lists the code each summary describes, so the command can tell when a summary is out of date.

::part{title="My take" lead="What I like, what I still find hard, and a few ideas I haven't proven."}

### Code review

Most of the time, the agent is a real help. It picks up basic security issues and bad coding practice, so the teammate can look at how the code behaves.

But it never runs out of things to say. Fix one issue, submit again, and it finds another. At some point the rest is minor, and a person has to say "good enough".

Agents made us faster at opening pull requests, not at approving them. Teammates review in their free time, and they have very little of it. Even then, they can't approve a pull request that has a merge conflict or is still waiting for the agent's review.

With more than 10 pull requests open at once, this is what happens to yours:

1. It passes the agent, and waits for a teammate with free time.
2. Before anyone gets to it, another pull request is merged, and now yours has a conflict.
3. You rebase. That counts as a new commit, so the agent's review starts all over again, and nobody can approve until it is done.
4. By then, the teammate who had time is busy again. Back to step 1.

Even a small change can get stuck in this loop, with nothing wrong in its code. Three things make it harder to fix:

- **We can't just remove the human review.** Agents still struggle to judge some UI changes.
- **The review machines are busy too.** There were more pull requests than they could comfortably handle, and a review could stop halfway when it reached its token limit.
- **Approval can become a formality.** With a long queue and little time, a quick approval is tempting, and then the human check means little.

My idea is to let a tag on the pull request decide who has to approve it:

- **Bug fix or minor change:** the agent's approval is enough.
- **UI change or new feature:** a person still has to approve.

Small fixes would then skip the wait, and teammates could spend their little free time on the changes that need a person. I haven't tested it yet.

### Knowledge base

An LLM knows nothing about your codebase when a session starts. You could put everything in `AGENTS.md`, the instruction file an agent reads at the start, but then every task pays for pages it doesn't need, and too much unrelated text can make the agent worse.

What I like most is the index. It gives the agent a short description of each topic and where to find the full content, so the agent opens a document only when it needs it. I do the same on my other projects, and I used this idea for [10,000 PDFs](/experience/viewsonic/infrastructure/pdf-data-handling) too.

Two things are still hard:

- **It becomes outdated quickly.** Many developers change the code often. One of my colleagues created the `knowledge-base-update` skill, which updates the knowledge files to match the codebase. It also runs on a schedule, but I haven't evaluated how well that works.
- **It is built for agents, not for people.** There is a lot of text, so it is hard for a person to debug it or find something useful in it.

### OpenSpec

Of the tools in this workflow, OpenSpec has been the least useful to me so far.

- **A chat is a poor place to design.** When I discuss a feature message by message, I find it hard to picture the whole architecture.
- **It starts coding too early.** The plan says what the feature should do, but not enough about how it fits the code we already have.
- **The archive is rarely opened.** Neither agents nor people go back to it much, the plans get outdated, and we had no clear way to clean them up.

My answer is to drop the OpenSpec workflow and use a simpler one:

1. **Plan and implement.** Iterate on a `plan.md` with the agent until it is ready, then implement it. Or go back and forth between the plan and the code. Both ways need a `plan.md`.
2. **Evaluate.** That loop is not good enough on its own. A separate evaluator agent also reviews the code, with no prior knowledge of the work.
3. **Document.** Once the plan is done, leave one Markdown file named after the feature, such as `login.md`. It holds the spec, the architecture and how to use the code. Keep it in the same folder as the code, or in one folder for all of these files. If an agent wrote the whole feature, the top of each code file can link to it.

The good part is that the code now links to its document, so an agent that opens the code also knows where to find the spec. With OpenSpec, agents don't look at the archive by default.

### Tests written by an agent

These are some of the difficulties I've encountered with tests written by an LLM:

- **Test quantity does not always mean useful coverage.** Generating a large number of test cases does not mean we are catching more bugs. Some of the tests have no value at all.
- **They can be slow or fragile.** To test asynchronous code, an agent may just add a `sleep()` and hope the work is done by then. If nobody reads the test, nobody notices.
- **High maintenance cost.** Badly designed tests check the same code across many test scripts, so a small change in the production code can mean editing more than ten of them. That is why tests must be carefully designed, instead of letting an LLM spam them.

I see value in test-driven development (TDD) and thorough testing for production development, while early feature experiments can start with lightweight smoke tests to catch basic runtime errors.

Once the developer is satisfied with the feature, they should define the scope of testing before asking an LLM to generate test cases: the key behaviors, edge cases and risks that need coverage. The agent can then write tests within that scope, instead of generating a large number of loosely targeted tests that add maintenance cost without meaningful coverage.

This is still a working idea, not a testing strategy I've fully validated.
