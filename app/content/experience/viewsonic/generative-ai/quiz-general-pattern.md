---
title: A general pattern for quiz generation
summary: How I made quizzes for every question that needs no calculation, with real quizzes as examples and one shared pipeline.
period: "2024"
role: Senior Software Engineer
group: quiz-generator
tags: [Python, LangGraph]
cover: /images/experience/viewsonic/generative-ai/quiz-fill-in-blank.webp
# A write-up that shares a method: the TL;DR lists takeaways, not Problem / What I did / Result (PAGE_DESIGN.md §3).
tldr:
  - "Real quizzes as examples matter most. Without them, the LLM misses the grade level, uses hard words and repeats the same topics."
  - "Examples can take over, too: the LLM may copy from them instead of following your instructions."
  - "One LangGraph pipeline serves every question that needs no calculation. Only the prompts change."
---

## Real quizzes come first

Good quizzes come from good examples. Put a few real quizzes in the prompt (few-shot prompting): the better they are, and the more you have, the better the result. So spend the time to collect every textbook and online quiz you can find.

Without examples, the LLM makes up a quiz on its own, and three problems show up:

- **Difficulty.** Asking for an elementary, middle school or high school question doesn't work at all.
- **Word level.** It uses hard words that elementary students can't read.
- **Variety.** It keeps coming back to the same topics.

Examples have a downside too. The LLM may lean on them too much: it ignores your instructions and copies content from the examples. Even so, you can't make good quizzes without them.

This page covers questions that need no calculation. When a question does, its answer must be checked by code, so math has [its own generator](/experience/viewsonic/generative-ai/quiz-math-generator).

## One pipeline, different prompts

Apart from the examples, most tasks look alike. I used the same LangGraph pipeline for all of them and changed only the prompts. Even the prompts are about 80% the same.

```mermaid
flowchart LR
  E[Bag of real quizzes] --> P[Preparation]
  T[Task-specific prompt] --> P
  P -.-> B[Background knowledge]
  P --> C[Content and title, GPT-4o-mini]
  B -.-> C
  C --> Q[All questions and options, GPT-4o]
  C -.-> V[Visual aids, FLUX1.1 Pro]
  Q --> O[Quiz]
  V -.-> O
```

- **Pick an example.** Filter the real quizzes by task, then pick one at random.
- **Write the content as plain text.** The LLM writes a better and longer passage when it can answer in plain text instead of a format such as JSON.
- **Write all the questions in one call.** A stronger model writes every question and its options at once. It's the lazy way, and the quality is lower. But you don't have to deal with repeated questions, their order, or questions that depend on each other, such as question 2 building on question 1.
- **Add what your task needs.** The rest is up to you. Literature questions often come with a picture of their topic, so I added one with FLUX, the best image model at the time. If your examples don't vary much, ask the LLM for more themes or topics first.

![The quiz generator: on the left, settings for key stage, Bloom's taxonomy level and quiz type, then the uploaded content, subject and topics; on the right, generated multiple-choice questions about C# programming](/images/experience/viewsonic/generative-ai/quiz-general-ui.webp "Making a quiz. The left panel is the input: level, quiz type, content and topics. The right panel is the result.")

![A fill-in-the-blank quiz about coral reefs: a passage with numbered blanks, four options for each blank, and an image of a reef](/images/experience/viewsonic/generative-ai/quiz-fill-in-blank.webp "A fill-in-the-blank quiz made with this pattern. The image is from FLUX.")

![A reading quiz: a job advert for sales managers and a multiple-choice question about which statement is true](/images/experience/viewsonic/generative-ai/quiz-reading-job-ad.webp "A reading quiz built on a short text, a job advert.")
![A fill-in-the-blank quiz about the pangolin: three paragraphs with numbered blanks and a drawing of a pangolin](/images/experience/viewsonic/generative-ai/quiz-fill-in-blank-pangolin.webp "A fill-in-the-blank passage about the pangolin.")

## What came next

This pattern became ver. 1 of the [quiz generator](/experience/viewsonic/generative-ai/quiz-generator-architecture). It worked well for subjects built on topics, such as History. But Chinese and English need very specific question types, and the LLM couldn't follow them. In ver. 2 we built each of those types by hand.
