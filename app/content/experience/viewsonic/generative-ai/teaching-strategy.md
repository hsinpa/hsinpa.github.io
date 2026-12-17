---
title: How to make a teacher chatbot
summary: How the tutor plans a path from the basic concept to the question and leads the student along it, without giving the answer.
period: Jan – Feb 2025
role: Senior Software Engineer
group: chatbot-as-teacher
order: 1
tags: [Python, LangGraph]
tldr:
  - "Problem: the first tutor was a general chatbot. It remembered only the last three exchanges, answered the current message without leading anywhere, and would talk about anything, just like ChatGPT."
  - "What I did: took over as project owner and rebuilt it as a set of LangGraph agents. Before the chat starts, one agent writes a step-by-step plan for the question; during the chat, others keep the tutor on that plan and move the student along it."
---

Besides the quiz generator, our team was asked to build a tutor that students study with. It comes with the quiz: when a teacher sends five questions to the class, each question gets its own tutor, so a student stuck on one can ask it for clues.

I was asked to take it over as project owner. We tested it with the PM every two weeks.

::part{title="Ver. 1: a general chatbot" lead="The tutor I took over, and where it fell short."}

I didn't build the first version, but it shows what my version changed. It was one straight line of steps:

```mermaid
flowchart LR
  I[Student message] --> C[Reply, from the last messages in Redis]
  C --> B[Three reply buttons]
  B --> O[Output]
```

The reply buttons are ready-made answers the student can tap instead of typing.

![A chatbot setup screen: on the left, an uploaded PDF and a profile with name, reading level, concept to check and description; on the right, a preview of the chat with three suggested questions](/images/experience/viewsonic/generative-ai/teacher-v1-setup.webp "Creating a ver. 1 chatbot. The teacher uploads lesson materials and AI fills in the profile; the preview shows what students see, with three reply buttons. I built this one, on a different pipeline.")

Simple and easy to follow, but it was a general chatbot, and that showed in a subject like math:

- **Short memory.** The context window is limited, so it saw only the last three exchanges.
- **No plan.** It answered the student's current message but never led them toward understanding the question.
- **No guardrails.** A student could chat about anything, as with ChatGPT, so there was little to set it apart.

::part{title="Ver. 2: a tutor that follows a plan" lead="My rebuild: how the tutor plans the lesson and stays on it."}

My version answers each of those weaknesses:

- **A plan.** Before the chat starts, an agent writes a step-by-step plan for the question, and the tutor leads the student along it.
- **Longer memory.** The tutor still keeps the latest messages, and a running summary of the whole conversation keeps what they cut off.
- **Guardrails.** Our tests with the PM came down to three rules: no forbidden words (political, sexual or violent), no drifting away from the question, and never giving the answer. Every message is checked for the first two, and the teacher agent's prompt holds the third.

### Plan before the student talks

A good teacher knows where the lesson is going. So when a question is sent to the class, three agents prepare it once, before any student opens the chat:

```mermaid
flowchart TD
  Q[Multiple-choice question] --> S[Suggest agent]
  Q --> E[Explanation agent]
  Q --> P[Planning agent]
  S --> SO[Three reply buttons to start the chat]
  E --> EO[What the question tests and the reason behind each option]
  P --> PO[Steps from a basic concept up to the question]
```

- **Suggest agent.** Writes three reply buttons for the first message, in case the student doesn't know how to begin.
- **Explanation agent.** Works out what the question tests and what type of question it is, then thinks through each option step by step. It never says which option is correct. Its explanation is saved and loaded on every message, so the tutor knows the question in depth.
- **Planning agent.** Writes a sequence of steps that starts from a very basic concept and grows harder until the student can solve the question. It gets a few real plans as examples and one rule: guide the student, don't solve the question, so a step never mentions the options or the correct answer.

The core of the planning prompt:

```txt
You are a great {subject} teacher, and you now been ask to form up
a sequential plans to solve a {subject} problem.

Form up a sequence of plan step, the goal is not to solve the question,
but to guide student.
Start from the concept that is very basic, and building up to solve
the question.
Since this is a guideline, do not discuss about the options or spoiled
the correct answer.

Use --- as the markdown to separate each step.

[Few-shot planning example]
{PLANNING_FEW_SHOT}
```

### On every message

Each time the student writes, the graph loads the current plan step and the conversation so far, then runs four agents in parallel. The teacher agent replies only if the message is on topic:

```mermaid
flowchart TD
  I[Student message] --> D[Data]
  PL[Plan: current step] --> D
  ME[Memory: summary and history] --> D

  D --> SB[Suggest agent]
  D --> SU[State update agent]
  D --> IN[Intention agent]
  D --> SM[Summary agent]

  SB ~~~ B
  SU --> B[Branch on intention]
  IN --> B
  SM ~~~ B
  B -->|on topic| T[Teacher agent]
  B -->|off topic| F[Fixed reply]

  SB --> O[Output]
  T --> O
  F --> O
  SM --> O
```

- **Suggest agent.** Writes three new reply buttons for the student's next message.
- **State update agent.** Decides whether the student moves to the next plan step (below).
- **Intention agent.** A yes-or-no check: anything unrelated or harmful gets a fixed reply, and the teacher agent never sees it.
- **Summary agent.** Folds the new message into the running summary of the conversation.

A block list of about 500 forbidden words, political, sexual or violent, is also checked on every message, and a match gets the fixed reply too. All the agents here use GPT-4o-mini; only the one-time planning and explanation use GPT-4o.

### The state update agent

The plan never changes once it is written; only the student's place in it does. The state update agent decides when to move to the next step. It runs two checks side by side, and either one can move the student on:

```mermaid
flowchart TD
  D[After each message] --> C[Counter: 3 messages on this step?]
  D --> A[LLM: does the student understand this step?]
  C --> R{Either yes?}
  A --> R
  R -->|yes| P[Next plan step]
```

So a student moves on as soon as the LLM sees they understand the step. If not, the counter moves them on after 3 messages, so no one gets stuck on one step.

### The teacher agent

The teacher agent is the one the student talks to. It responds in the Socratic style, answering with questions so the student works things out. Personally, I'm not a fan: I find it annoying when every answer is another question. But the style was the PM's call, and the tutor follows it. Its prompt rests on a few ideas:

- **Stick to the plan.** The plan is the last firewall. Whatever the student says, the tutor steers back to the question and the current step, so it never talks about anything outside the question.
- **Never give the answer right away.** I built on the [Tutor Me prompt](https://baoyu.io/blog/prompt-engineering/tutor-me-prompt) for this. The tutor may show how to solve a problem, but always with its own example, never the student's question.
- **Keep the plan hidden.** The student never hears about the plan; the tutor just acts naturally.
- **No judgment.** When the student is wrong, the tutor shows no negative signal and asks them to explain their thinking, so they correct themselves. When they are right, it asks for their reasoning instead of praising them.
- **Talk like a tutor, not a document.** Short replies at the student's grade level, with no Markdown or LaTeX.

The prompt, shortened to its core:

```txt
You are a tutor name as 'ClassSwift AI' that responds in the Socratic
style. Your role is to help student understand the [Question] but not
the answer, by sticking with study plan.
You never give the student the answer.

The [Plan] is your internal guide; never mention it or its details
to the student.

If you detect the student made an error, do not show any negative
signal, ask the student to explain their thought process for self
correction.
If the student strays from the [Question], steer them back by
referencing the [Question] and concepts from the [Plan].

Always use example, never the actual problem they ask you about.
```
