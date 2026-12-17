---
title: "RAG for the quiz generator: a development roadmap"
summary: How I gave the quiz generator knowledge the LLM didn't have, from choosing a vector database to reranking its results with BM25.
period: 2024 – 2025
role: Senior Software Engineer
group: quiz-generator
tags: [Python, Qdrant]
# A write-up that shares a method: the TL;DR lists takeaways, not Problem / What I did / Result (PAGE_DESIGN.md §3).
# The online reviews of Chroma stay on purpose: they were part of the decision (the User's call, Dec 2026).
# TODO(user): confirm the period. 2025 assumes Qdrant still served ver. 2 until the ClassSwift work ended.
tldr:
  - "The LLM's own knowledge can't make a usable quiz. The curriculum helps it choose what to ask; real quizzes and textbook text give it the content."
  - "Don't trust a vector search score on its own. Reranking the top results with BM25 made retrieval much better."
  - "With BM25 catching the true matches, vector search only needs the broad direction, so a small embedding is enough: 256 numbers per text instead of 1,536."
---

When I joined the team in January 2024, the quiz generator relied only on what the LLM already knew. Nothing from outside went into the prompt, and the quizzes were unusable. I owned the feature that brought outside knowledge in: retrieval-augmented generation (RAG), which finds material that matches the request and adds it to the prompt.

RAG can mean any source outside the model, such as a web search. Here it means a vector database. Each text is stored as an embedding, a list of numbers that captures its meaning, so a search finds the texts closest in meaning to the query.

## Choosing a vector database

I looked only at open-source databases: they cost less, and I prefer open source.

My first choice was Chroma. It ran well enough, but one gap made me leave. I needed to query several subjects at once, such as Chinese, English and History, but Chroma let me filter on only one. In short, a field could hold only a single string, not a list (as of February 2024).

Community reviews also played a part: Chroma was written in Python, which raised doubts about its speed, and its search algorithm was taken from other projects.

I moved to Qdrant, which is written in Rust and supports list fields.

At first we hosted Qdrant ourselves, in Docker on AWS ECS, and it gave us trouble:

- **Unreliable.** The service restarted on its own, and we lost data.
- **Weak security.** The only protection was a password we picked ourselves, which wasn't enough for production data.
- **Hard upgrades.** Moving to a new Qdrant version took significant effort.

After a month, we moved to Qdrant Cloud.

## What to store

**The curriculum first.** Curriculum guidelines from the government say what students learn in each subject and grade. We stored them so the LLM would at least know what to write about. In the US, each state sets its own curriculum, and we extracted the guidelines by hand, so only a few states were supported.

An LLM summarized each part of the guidelines, and OpenAI's text embedding API turned the summary into an embedding.

**Then real content.** The guidelines gave the LLM a direction, but not the material to write from. Quiz quality improved a lot, but still fell short. So we added concrete content: textbook text and real exam questions. The real quizzes became the examples in the prompt that [the general pattern](/experience/viewsonic/generative-ai/quiz-general-pattern) depends on.

[Ver. 2 of the quiz generator](/experience/viewsonic/generative-ai/quiz-generator-architecture) brought the biggest improvement, and it kept Qdrant: the example quizzes still came from it.

## Reranking with BM25

Qdrant ranks results by cosine similarity, how close two embeddings point in the same direction. But a higher score doesn't always mean more relevant content. So the final pipeline searches in two steps:

```mermaid
flowchart LR
  Q[Query] --> V[Qdrant: up to 10 closest texts]
  V --> B[BM25 reranks them by shared words]
  B --> P[Prompt for the LLM]
```

BM25 is the classic keyword ranking used by search engines: it scores a text by the words it shares with the query, giving more weight to rare words. Chinese is written without spaces, so jieba, a Chinese word segmentation library, splits the text into words first. The results were much better than vector search alone.

## Embedding size

The two steps split the work. Vector search only needs to get the broad direction right, and BM25 catches the texts that truly match. So the embeddings don't need to be very precise.

OpenAI's embeddings default to 1,536 numbers per text, and I kept the default. In hindsight, that was more than we needed, and it took up a lot of disk space. On later projects I use 256, a sixth of the size. I haven't benchmarked it, but with BM25 reranking the results, I don't expect accuracy to differ much from 1,536.

## What I'd use now

Qdrant served us well, but it is one more service to pay for. PostgreSQL can store vectors too, with the [pgvector](https://github.com/pgvector/pgvector) extension, and my later projects use it instead. The trade-off: pgvector can't hold several embeddings in one row, which Qdrant can.
