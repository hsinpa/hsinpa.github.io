---
title: Pull request agent
summary: A code review bot for GitHub pull requests that costs cents per developer a month, follows the team's own review rules and installs in two steps.
period: Jun 2025
role: Senior Software Engineer
group: pull-request-agent
tags: [Python, LangGraph, GitHub Actions]
cover: /images/experience/viewsonic/generative-ai/pr-agent-comment.webp
links:
  github: https://github.com/hsinpa/PR_AUTO
# One page for the whole topic (the User's call, Dec 2026), in two parts (`::part`): background, then architecture.
# TODO(user): Notion also gives $13.3 per seat on GPT-4.1, but at $2 / $8 per million tokens the same assumptions come to about $2.80. Confirm before adding it.
tldr:
  - "Problem: ready-made review assistants such as GitHub Copilot and Gemini Code Assist charge about $20 per developer a month, and Copilot couldn't be told what to check."
  - "What I did: built a review bot that runs as a GitHub Action on our own LLM key. It reads the team's review rules from a text file in the repo and installs with one workflow file and one secret."
  - "Result: another team, the deep machine learning team, adopted it too."
---

::part{title="Background" lead="Why I built it, what it costs, and how a team sets it up."}

### What it is

The agent reviews pull requests on GitHub. It runs as a GitHub Action, GitHub's built-in automation, so there is no server to host. When someone opens a pull request, or asks for it in a comment, the agent reads the change and replies with a comment of its own.

![A pull request comment "/comment", answered by the github-actions bot with a summary of the change: it removes three Python files of a CartPole reinforcement learning demo](/images/experience/viewsonic/generative-ai/pr-agent-comment.webp "Asked with /comment, the bot summarizes what the pull request changes.")

### Why it exists

In January 2025, as ViewSonic changed direction, the Generative AI team moved to another department and stopped working on ClassSwift, the classroom app we had built AI features for. We needed new work, and I already had a clear idea of how a pull request reviewer should be built.

I pitched it to the department director as a cheaper option than paid review tools: I build it once, and any software team in the department can use it for a fraction of a paid seat. The director agreed, and it became one of my yearly objectives (OKRs). Later, the deep machine learning team adopted it too.

### Cost

I built the agent in June 2025, so all prices here are from then; they have changed since.

| | GitHub Copilot | Gemini Code Assist | Our agent on Gemini 2.5 Flash |
|---|---|---|---|
| Per developer, per month | $19 | $22.8 | about $0.21 |

My estimate assumes each developer opens 5 pull requests a day, 20 working days a month, and each review reads 6,000 tokens and writes 2,000. At Gemini 2.5 Flash's price of $0.15 per million input tokens and $0.60 per million output tokens, that comes to about $0.21.

It isn't a fair comparison: a Copilot seat comes with many other features, while this agent only reviews pull requests. But for reviews alone, the gap is huge.

### Your own review rules

Each team decides what the agent checks and how it answers. The rules live in a plain text file in the repo, `pr_agent_config/custom_instruction.txt`, written as an ordinary prompt. For a Python repo, it can be as short as this:

```txt
Style & Format
PEP 8 violations, import order, naming conventions

Code Quality
Logic errors, performance issues, security concerns

Output Format
List only the issues found, with line numbers and a 1-2 sentence fix
```

Gemini Code Assist can take custom rules too; Copilot couldn't at the time.

### Installation

Setting it up in a repo takes two steps:

1. Copy the workflow file into `.github/workflows/`.
2. Add the LLM's API key to the repo's GitHub Actions secrets.

That's it: the next pull request gets a review. The workflow file also names the LLM to use, from OpenAI, Azure OpenAI, Google Gemini or Anthropic, so each team can trade cost against quality.

::part{title="Architecture" lead="How the agent runs inside GitHub Actions, from the trigger to the review comment."}

### Two ways to start a review

The workflow file listens for two GitHub events: a pull request that is opened or reopened, and a new comment.

```yaml
on:
  pull_request:
    types: [opened, reopened]
  issue_comment:
    types: [created]
```

The last step of the workflow passes the whole event to a Python script, which picks a route by its name. A comment can be anything, so that route checks first: it reads the newest comment on the pull request and goes on only if it is exactly `/comment`. The comment event also names the pull request's data differently, so the route fetches it again, then runs the same review as a new pull request.

```mermaid
flowchart TB
  E[GitHub event] -->|"comment: /comment"| F[Fetch PR data] --> R[Review]
  E -->|pull request| R
```

### The review

A review has two stages: a quick summary, then the actual review, which takes longer.

```mermaid
flowchart TB
  subgraph fetch [Fetch in parallel]
    direction LR
    P[Patch] ~~~ I[Review rules] ~~~ L[Changed files]
  end
  fetch --> SA[Summary agent] --> D[Fetch imported files]
  D --> DR[Draft agent]
  DR --> A1[Issue agent 1] & A2[Issue agent 2] & A3[Issue agent …]
```

- **Summary.** The patch is split by commit, keeping only code files. The summary agent reads it and says what the pull request is about. It replies in under 3 seconds and goes on the pull request as the first comment, so the author knows right away that the bot is working, not stuck, while the full review runs.
- **Drafts.** One LLM call reads the whole patch, the team's rules and the imported files, and returns a short list of possible issues. Each has a title, a priority (high, medium or low), the file, and the imported files worth a look. It names the problem without going into detail.
- **One agent per issue.** Each issue then gets its own LLM call, all running in parallel. It sees only that issue's part of the patch, its file and the imports the draft named, and writes the full explanation. Each one posts its comment as soon as it is done, so nobody waits for the slowest.

The steps run as a LangGraph workflow, LangGraph being a framework for chaining LLM calls.

### Reading the imports too

As far as I know, GitHub Copilot and Gemini Code Assist review only the patch. But the evidence for an issue often sits in another file: the function a change calls, or the class it extends. So for every changed file, my agent also reads the files it imports.

1. **Find the import lines.** A regular expression collects every line that starts with an import keyword, such as `import`, `from`, `#include`, `using`, `use` or `require`, so it works across languages.
2. **Turn them into file paths.** An LLM reads those lines with the repo's file list and returns the paths of the imported files, skipping third-party packages. For example, from these imports:

   ```python
   import asyncio
   import re
   from src.model.pull_request_model import FileModel
   from src.utility.fetch_utility import fetch_github_file
   ```

   it returns `src/model/pull_request_model.py` and `src/utility/fetch_utility.py`, and skips `asyncio` and `re`, which come with Python.
3. **Fetch the files** through the GitHub API, at the pull request's commit.

### Limitations

- **Imports must look like file paths.** C# and Java import a namespace or package, which doesn't say which file it lives in, so the agent can't find their imported files.
- **GitHub only.** It runs as a GitHub Action and uses GitHub's API, so it doesn't work with other Git hosts.
- **Comments aren't tied to a line.** The LLM couldn't reliably tell the right line number, so every comment goes on the pull request as a whole instead of on the line.

### Looking back

The technique is outdated. I wrote the review as a fixed pipeline: my code decided which files the LLM saw and in what order, down to guessing imports with a regular expression. As of December 2026, pull requests are reviewed with an agent harness such as Claude Code, which gives the LLM tools to search the repo, open any file and run the code, and lets it decide where to look. It does better on its own what my pipeline tried to script, so I wouldn't build this again.
