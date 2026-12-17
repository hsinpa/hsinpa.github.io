---
title: Quiz generator architecture
summary: How we moved from letting the LLM write whole quizzes to handcrafted question types, where code does most of the work and the LLM fills in only a few parts.
period: 2024 – 2025
role: Senior Software Engineer
group: quiz-generator
tags: [Python, LangGraph]
cover: /images/experience/viewsonic/generative-ai/quiz-generator.webp
# Don't use quiz-fill-in-blank.webp here: it is ver. 1 output and belongs to quiz-general-pattern.md.
tldr:
  - "Problem: the first version let the LLM write each question, and it couldn't follow the specific question types of Chinese and English, our two most used subjects. Complaints about quiz quality piled up."
  - "What I did: in the second version, built the step that reads the textbook page, and handcrafted three Chinese and four English question types."
  - "Result: every question now follows its type's pattern, and the vision step catches nearly 90% of the words the textbook marks as important."
---

## Ver. 1: the LLM writes everything (2024)

The first version covered three subjects: Math, History, and General for everything else, which I owned. The LLM wrote each question on its own, from the lesson and a few real questions as examples; [A general pattern for quiz generation](/experience/viewsonic/generative-ai/quiz-general-pattern) explains how.

![The quiz generator: the teacher picks the lesson and question type on the left, then sends a question to the whole class](/images/experience/viewsonic/generative-ai/quiz-generator.webp "The teacher's view. Ver. 2 kept this interface; only the questions changed.")
That suited a subject built on topics, like History, but Chinese and English had far more traffic than any other subject:

| Subject | Questions per day |
|---|---|
| Chinese | About 1,000 |
| English | About 1,000 |
| Math | Hundreds |
| Each other subject | Fewer than 20 |

In Chinese and English, teachers ask for very specific question types, such as which character has a different radical, or which verb form fits a sentence. Left to itself, the LLM couldn't hold to those patterns, so for the two subjects used most, ver. 1 was unusable. Complaints about quiz quality kept coming in, and the team was under heavy pressure to fix it.

## Ver. 2: handcrafted question types (2025)

In ver. 2 we rebuilt specific question types in Chinese and English; the other subjects stayed on ver. 1. We studied how real questions of each type are written and built almost every type by hand, so the LLM writes only the few parts that change. It took about one month per subject, with five people, but it made the output controllable.

| Part of a question | Ver. 1 | Ver. 2 |
|---|---|---|
| Question stem | LLM | Template |
| Options | LLM | Code and knowledge graph; LLM for some |
| Explanation | LLM | Template |
| Facts (pronunciation, radicals, word meanings) | LLM | Knowledge graph of the Chinese lexicon (Neo4j) |

The knowledge graph is a Neo4j database of Chinese characters and words, with their pronunciations, radicals and meanings, hosted on our own machine. A colleague built it, with heavy help from LLMs. Once it was built, the facts in a question came from the graph, so the LLM no longer had the chance to make them up.

## How a quiz is made

A vision model (Gemini) reads the textbook photo once and returns its text, key points and the important words (next section). The questions are split between the chosen types, and each type runs its own generator in parallel. I built the shaded step and 7 of the 26 generators.

```mermaid
flowchart LR
  V[Vision model reads the textbook photo] --> S[Split questions by type]
  S --> G[26 type generators, in parallel]
  G --> M[One quiz]
  classDef mine fill:#e8edfb,stroke:#1d4ed8
  class V mine
```

## Finding the important words

Textbooks mark their key words with a color highlight or an underline. Plain text recognition (OCR) reads the words but loses the marks, so it found almost none of them. Gemini, at the time (April 2025) considered the best vision model, sees the marks, but on the page as printed it caught only about 30% of the marked words.

I tried several prompting techniques on Gemini. The best result came from drawing a box around each marked word: Gemini then caught them nearly 90% of the time. So the vision step became two models:

```mermaid
flowchart LR
  Y[YOLO11 boxes the highlighted and underlined words] --> G[Gemini reads the boxed page]
  G --> O[Text, key points and important words]
  classDef mine fill:#e8edfb,stroke:#1d4ed8
  class Y,G mine
```

- **Training the detector.** A colleague collected screenshots of real textbook pages, and I labeled the marked words with Ultralytics' tools to train YOLO11, an object detection model.
- **Its own server.** The detector runs on a separate server, so its heavy computing doesn't slow down the quiz generator.

::metric{value="~0%" label="marked words found by OCR"}
::metric{value="~30%" label="found by Gemini on the printed page"}
::metric{value="~90%" label="found by Gemini with YOLO11 boxes"}

## Chinese and English

The two languages share the pipeline but get their material differently.

| | Chinese | English |
|---|---|---|
| Question types | 6 | 20 |
| Material | Knowledge graph of the Chinese lexicon | English passages up to the student's grade, and the lesson's core concepts picked by the LLM |
| Keeping questions correct | Facts come from the graph, not the LLM | A check after each multiple-choice question; the LLM fixes it until it passes |

The three Chinese types I built:

| Type | Grades | What the LLM writes |
|---|---|---|
| Character radical (部首) | 1–6 | Nothing |
| Character meaning (字義) | 3–9 | The options |
| Reading comprehension (文意) | 1–12 | The question and the answer |

In English I built four of the twenty types, all for grades 3–9: verb usage, adjective and adverb usage, and reading comprehension as multiple choice, and fill in the blank as short answer.

## Example: Character meaning (字義)

Every type is a plug-in: a template, a source of material, and a small slot for the LLM. This type, one of those I built, shows how the three fit together. The student sees pairs of words that share a character and picks the pair where the character means the same:

> 以下「 」中的字，哪組的意思相同？ (In which pair does the marked character mean the same?)
>
> ① 月「初」/「初」級　② 「夏」朝/「夏」至　…

```mermaid
flowchart LR
  V[Vocabulary from the page] --> G[Knowledge graph: 4 groups of words that share a character]
  G --> S[Gemini Flash: 1 pair, same meaning]
  G --> D[Gemini Flash: 3 pairs, different meaning]
  S --> T[Template: stem, options, explanation]
  D --> T
```

1. **Candidate words.** The vocabulary from the vision step. If it holds fewer than four words, GPT-4o-mini picks more two-character words from the text.
2. **Material from the graph.** One Neo4j query finds, for each candidate, up to eight two-character words that share one of its characters and suit the student's grade, each with its definition. The first group becomes the correct option, the next three the wrong ones.
3. **The LLM's slot.** Two Gemini Flash calls run in parallel: one picks a word where the character keeps its meaning, the other three words where it changes. If a word the LLM picks doesn't contain the character, a word from the graph takes its place.
4. **The template.** It writes the stem, shuffles the four options, and builds the explanation from the graph's definitions.

**What I'd change.** The graph stores definitions per word, not per character, so "same meaning" is judged on whole words, and the explanation can describe the word rather than the character. Linking each character to its own meanings in the graph would fix this.

## The validation process

How we checked the quizzes changed as much as how we made them.

| | Ver. 1 | Ver. 2 |
|---|---|---|
| Review | Once a month | Every two weeks |
| Reviewers | PM and colleagues | PM, colleagues and the sales team |
| What we caught | System bugs | System bugs and content errors |

In ver. 1, none of us knew what a valid question of each type looks like, so we couldn't catch errors in the content ourselves, only bugs in the system. Many of our salespeople were teachers before. They know our customers and which quiz content is correct for them. In ver. 2 we kept iterating with them until they were satisfied, and that loop mattered as much as the handcrafted types.
