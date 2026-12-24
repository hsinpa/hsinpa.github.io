---
title: Building an agent harness
summary: A small AI agent built from an empty loop in Rust, without an agent framework, to learn how tools, memory and context work around a language model.
section: tech-sharing
date: Dec 2026
category: AI agents
tags: [Rust, llama.cpp, Claude Code]
cover: /images/projects/agent-harness.webp
links:
  github: https://github.com/hsinpa/agent_harness
---

## Why I made it

A language model only takes text in and gives text back. It can't open a file, run a command or remember the last message. The program around it does all of that, and it is called a harness. Claude Code is one example.

I wanted to understand a harness well enough to explain every part of it, so I built a small one, inspired by Tejas Kumar's talk [Build a Coding Agent Harness From an Empty Loop](https://www.youtube.com/watch?v=hUCn9ZnXujQ). The design is mine, and Claude Code wrote the code.

The model runs on my own computer with llama.cpp. This isn't a production tool, so I kept every part simple.

## Two loops

The whole harness is one loop inside another:

- **The outer loop is the conversation.** Each round starts with a message from the user and ends with an answer. With only this loop, it is a chatbot.
- **The inner loop makes it an agent.** The model can ask for a tool, see the result, and decide what to do next, as many times as it needs before it answers.

For example, I asked it to write a poem about startups and save it in the project:

1. `list` → sees the project folder
2. `write` → fails, no `poems` folder
3. `shell` → creates the folder
4. `write` → saves `poems/startup.md`
5. Answers: "Done!"

One message from me, five calls to the model.

In pseudocode:

```rust
// Outer loop: one round per user message
loop {
    let mut input = user_message();

    // Inner loop: one round per call to the model
    loop {
        let reply = call_model(input);

        if reply.tool_calls.is_empty() {
            show(reply);
            break; // back to the user
        }

        input = run_tools(reply.tool_calls);
    }
}
```

## Default context

Every request starts with the same background information:

- **Instructions.** What its job is and how to work, such as checking a file instead of guessing its contents.
- **Operating system.** Windows, macOS or Linux, so it writes commands that work on this computer.
- **Current folder.** Where the harness runs, so the model knows where to look for and save files.
- **Today's date.** The model can't know it from its training.

The model could find some of this with tools, but each try costs another round of the inner loop.

This context is not part of the conversation, so it stays when the user starts a new one or the old messages are summarized.

## Tools

The model only sees a list of tools, like these two (shortened):

```yaml
tools:
  - name: list
    description: List a folder.
    parameters:
      path: text

  - name: shell
    description: Run a command. Every
      call is a new terminal.
    parameters:
      command: text
```

It replies with a name and parameters. The harness runs the matching function and sends the result back.

Inspired by [Pi](https://pi.dev), I only included the basics: `list`, `read`, `write` and `shell`. Others, such as web browsing or subagents, can be added to the list when needed.

## Guardrail

Most of the time, I want the agent to make its own decisions. But a model can make dumb ones, and some actions should never happen.

There are two ways to stop them:

- **Prompt.** Write "never do this" in the instructions. The model works by probability, so it usually follows the rule, but not always.
- **Guardrail.** A fixed rule in the harness's code. It checks each tool call before running it, and the model can't skip it.

### In my harness

The rule is simple, and it checks only the tool's name:

| Tool | Rule |
|---|---|
| `list`, `read` | Run |
| `write`, `shell` | Ask the user first |

When the harness asks, the user has three choices:

- **Press Enter.** The tool runs.
- **Say no.** The tool doesn't run, and the model is told that the user stopped it.
- **Type something else to do.** The tool doesn't run, and the model gets the user's message and follows it instead.

### In real work

The rule should be more precise, and check what the command does:

| Command | Rule |
|---|---|
| Most commands | Run |
| `git push` | Stop |
| `rm` on something important | Stop |

This gives the agent more freedom, and still stops a disaster before it happens.

## Memory and cache

### Memory

A language model remembers nothing between API calls. Each call starts from zero, so if I ask "what did I just say?", it can only answer when my last message is sent again too.

That is why memory exists. The harness records everything in order: messages, tool calls and their results, guardrail stops, even the model's thinking. All of it is sent with every call, except the thinking.

### Cache

The longer the conversation, the more tokens the model has to process on every call. Prompt caching lets the inference server reuse the tokens it has already processed, so only the new ones need work. This makes each call faster and cheaper.

The server compares the new request with the last one, token by token, and stops at the first difference. The basic idea in pseudocode:

```rust
let mut same = 0;

while same < last.len()
    && same < new.len()
    && last[same] == new[same]
{
    same += 1;
}

reuse(new[..same]);
process(new[same..]);
```

Each letter here is one message:

```text
[A][B][C] => [A][B][C][D]   cache hit
[A][B][C] => [S][C]         cache miss
```

In the second line, `A` and `B` were compacted into a summary, `S`. `C` is the same message, but what comes before it changed, so both `S` and `C` are processed.

To save the most tokens, the harness keeps the start of the request the same. The default context is built once and always goes first, and new messages are only added to the end.

## Context management

There are two reasons to manage the context:

- **Capacity.** Only a limited number of tokens can be sent to a model at once.
- **Cost.** Every token sent costs money.

The art of context management is to send fewer tokens and still keep most of the information. There are many ways to do it, and here I will only talk about one: compacting.

### Compacting

Compacting is already a deep topic, because anything that makes the content shorter counts. For example:

- **Cut it.** Keep only the first 200 tokens of a long paragraph.
- **Move it to disk.** Save the full result of a tool call in a file. The model gets only a short part of it, and is told where to find the rest.
- **Summarize it.** Ask a model to write a short version.

### In my harness

I used a simple one, the summary. The harness sends the conversation to the model, asks for a short summary, and replaces the old messages with it.

This can start in two ways:

- **Manually.** The user types `/compact`.
- **Automatically.** A request is rejected because it is over the limit. The harness compacts the conversation, then the model continues the task.

## What I learned

A harness doesn't make the model smarter, but it decides what the model can see and do.

The loops are simple. For me, the hardest and most interesting part is context management: deciding what the model needs to know, and what can be left out.


### The local model

The model I use is Qwen4-35B, an open model that anyone can download and run. I find it super strong. For me, it can replace a model at the level of Claude Sonnet.

My computer has 32 GB of RAM and a graphics card with 16 GB, and the model barely runs on it, so I don't think I will use it often.

But if open models keep getting smaller, we might finally be free from the monopoly of a few big companies.
