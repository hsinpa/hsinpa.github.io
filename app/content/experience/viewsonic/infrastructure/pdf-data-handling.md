---
title: "Data handling: preparing 10,000 PDFs for an AI agent"
summary: How I turned over 10,000 product PDFs into something an AI agent can search easily, with short summaries and folder indexes that lead to the right file. It serves an internal sales chatbot.
period: 2026
role: Senior Software Engineer
tags: [Gemini, AWS]
# The page is about the data. The chatbot is only the product it serves, so it stays in the intro; the User didn't write it.
# No Result bullet on purpose (PAGE_DESIGN.md §7).
# Karpathy's X post (Apr 2, 2026) is the idea; the index and the ~100 sources come from his gist (Apr 4, 2026).
# The PDF count (slightly over 10,000) is from the User, Dec 2026.
tldr:
  - "Problem: the sales team's product information was spread across more than 10,000 PDFs, over 80 GB in total. An AI agent can't open them all to answer one question."
  - "What I did: summarized the PDFs in bulk with the Gemini Batch API, and designed folder indexes of Markdown files, so the agent reads a few short texts and opens only the PDF it needs."
---

## What it is for

ViewSonic's CEO wanted the sales team to find product information by asking a chatbot. Until then, a salesperson went at least three folders deep in Dropbox, then opened the PDFs one by one to find a single fact.

The team tried NotebookLM first, Google's tool for asking questions about documents you upload. It searched well, but it couldn't hold all our files. Sales also wanted competitor analysis and charts, which Gemini or ChatGPT could easily do and NotebookLM couldn't, and everyone had to apply for a Google account just to test it.

So the team moved to its own chatbot, an agent built with the Claude Agent SDK that can look through folders and read files by itself. I didn't write the chatbot. I worked on the data behind it: getting the information out of the PDFs, and making it easy for the agent to find.

## Folders instead of a vector database

I first suggested Qdrant, a vector database that finds text by meaning. I had used it for [the quiz generator](/experience/viewsonic/generative-ai/quiz-rag-roadmap). For an experiment, though, it was one more system to set up and maintain, so we went with something simpler: plain folders and Markdown files.

I borrowed the idea from Andrej Karpathy, who shared [how he uses LLMs to build his own knowledge bases](https://x.com/karpathy/status/2039805659525644595) out of Markdown files. The LLM reads an index file first, then opens only the pages it needs, with no vector database. [His write-up](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) describes one index for about 100 sources. We had over 10,000 PDFs, so I changed the design: each folder level has its own index. I pitched it to my colleagues and manager, and got their feedback on it.

The PDFs are sorted into folders that get more specific at each level. An `index.md` says what is in each subfolder, and a `readme.md` in the last folder lists its PDFs with a short summary of each:

```txt
documents/
├── index.md              # Guide to the top-level folders
└── products/
    ├── index.md          # Guide to the product categories
    └── projectors/
        ├── index.md      # Guide to the projector types
        └── 4k/
            ├── readme.md # Summary of each PDF
            ├── model-a.pdf
            └── model-b.pdf
```

For a question about a 4K projector, the agent takes the same path a person would, but reads a few short text files on the way:

```mermaid
flowchart TB
  Q["Question from sales"] --> I["<b>index.md</b><br/>Which folder?"]
  I -- "One level down" --> I
  I -- "Last folder" --> R["<b>readme.md</b><br/>Which PDF?"]
  R -- "Summary is enough" --> A["Answer"]
  R -- "Needs detail" --> P["Open the PDF"]
  P --> A
```

It opens a PDF only when the summary isn't enough, or when it needs to check a fact.

## Getting the information out of the PDFs

The indexes are only as good as the summaries in them, and nobody could write over 10,000 of those by hand. I compared the batch APIs of OpenAI and Gemini, which process a large set of requests in the background. I chose Gemini 3 Flash, mainly because it was cheaper and faster.

The Batch API needs a way to reach each PDF. So I first uploaded all the PDFs again, this time to Amazon S3, which gave each one its own URL. Then I generated a JSONL file, a text file with one request per line: the URL of one PDF and the summary prompt.

```mermaid
flowchart TB
  D["PDFs from Dropbox"] -- "Upload" --> S["<b>S3</b><br/>One URL per PDF"]
  S --> J["<b>JSONL file</b><br/>One request per PDF"]
  J --> G["<b>Gemini Batch API</b>"]
  G -- "Done" --> M["Summaries"]
  G -- "Failed" --> F["New JSONL file,<br/>failed requests only"]
  F --> G
```

Two choices made it work at this size:

- **Send URLs, not files.** The upload to S3 was an extra step, but putting the PDFs inside the requests was much slower in my tests.
- **Retry only what failed.** Failed requests go into a new file and run again, until another round no longer helps.

Some PDFs failed every time. They were unusually large, with single pages over 10 MB, so they had to be handled separately.
