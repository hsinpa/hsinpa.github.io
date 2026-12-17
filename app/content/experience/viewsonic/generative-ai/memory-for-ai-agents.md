---
title: Memory for AI agents
summary: Three ways to give an agent memory without sending the whole conversation each time, from the easiest to the most precise.
period: "2025"
role: Senior Software Engineer
group: chatbot-as-teacher
order: 2
tags: [Python]
# A write-up that shares a method: the TL;DR lists takeaways, not Problem / What I did / Result (PAGE_DESIGN.md §3).
tldr:
  - "Don't send the whole conversation. Even with long context windows, the LLM loses focus on the middle of a long prompt."
  - "Summarize on every turn. A running summary keeps what the last few messages drop, such as the user's name and why they came."
  - "When a fact must stay exact, let the LLM keep its own knowledge database through function calls."
---

The simplest memory for a chatbot is to send every past message with each new one. Context windows keep growing, so it's tempting. But a long prompt has a cost beyond tokens: the LLM loses focus, and whatever sits in the middle of the prompt tends to be ignored.

So I don't send everything. Here are three ways I give an agent memory, from the easiest to the most advanced. They stack: each one covers what the one before it loses.

## Keep only the last few messages

Send only the latest N messages. In my experience, N = 4 is usually enough.

The catch: anything older than N is gone. If the user said their name or why they came in the first message, the agent forgets it a few turns later.

## A running summary

A summary brings that back. Keep one short summary of the whole conversation, and on every turn, merge the newest messages into it. The agent then gets the summary plus the last few messages, so important early details stay in the prompt.

```mermaid
flowchart LR
  S[Running summary] --> P[Prompt]
  H[Last N messages] --> P
  U[New message] --> P
  P --> R[Reply]
  R --> A[Summary agent]
  A -->|merge the new exchange| S
```

Two things make the summary useful:

- **Update it every turn.** Merge the past summary and the current messages into a new one, instead of summarizing the whole history again.
- **Focus on the user.** What the user says matters more than what the AI replied, so the prompt asks to summarize the human side in more detail.

The prompt I use:

```txt
Your task is to track past summary, and merge current messages into it,
to form a new summary, the next round's summarization.
It is encourage to emphasize more on summarizing human responses than
Conversation AI.
The past summary might be empty.

[Past summary]
'''
{past_summary}
'''

[Current messages]
Format on current messages
user => input coming from human user
ai => message spawn by conversation AI
they are separate by ;
'''
user => {user_message}
ai => {ai_message}
'''

Use your own word, to summarize both [Past summary] and [Current messages]
into one short paragraph.

Make sure the logic is fluent. Keep the length concise and short.

Do not mention 'Here is the merged summary'
```

The [tutor](/experience/viewsonic/generative-ai/teaching-strategy) uses this: a summary agent runs on every message, side by side with its other agents.

## A knowledge database

A summary is still the LLM's own wording, and it decides what to keep. When a fact must stay exact, store it on its own. A knowledge database is, literally, just a dictionary of facts. Two things need deciding up front:

- **What to remember.** The categories the LLM should watch for, such as likes and dislikes, physical items, or known facts.
- **What it can do.** The actions the LLM may take on the database: add, update or delete a fact. The LLM takes them through function calling, where it answers with a structured call to your code instead of text.

I built this outside ViewSonic, for a psychology mentor chatbot with a friend. There, each fact is a triple: who it is about, how they relate, and to what. Together, the triples form a small knowledge graph:

```mermaid
flowchart LR
  U[User] -->|is allergic to| S[Shellfish]
  U -->|husband| H[Husband]
  H -->|doesn't like| T[Tuna]
```

After each message, the LLM returns function calls that change the graph: add a triple, update one, or delete one. If the user later says their husband has started eating tuna, the LLM deletes "Husband doesn't like tuna".

The LLM only proposes the change; your code applies it to the database. That is more work than a summary, but you control what gets remembered and how precisely.
