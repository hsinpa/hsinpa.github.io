---
title: Making a math quiz generator correct (2024)
summary: A prototype that adds diagrams to generated math questions by drawing them as SVG, and checks each answer with code.
period: "2024"
role: Senior Software Engineer
group: quiz-generator
tags: [Python, LangGraph, SymPy]
cover: /images/experience/viewsonic/generative-ai/quiz-math-example.webp
# A write-up that shares a method: the TL;DR lists takeaways, not Problem / What I did / Result (PAGE_DESIGN.md §3).
tldr:
  - "Diagrams are drawn as SVG, which is code, because the image models of 2024 couldn't draw a clock, a calendar or a count of apples correctly."
  - "An LLM can't be trusted to calculate, so the answer comes from code whenever it can: the LLM writes SymPy code and Python runs it."
---

Until then, our math quiz generator wrote text-only questions. Real math questions often come with a diagram, a table or a graph, and in some of them the diagram is the question itself.

I had pitched a way to add them to my manager, who later gave me a $10 Claude budget to build it. I showed the result at a team sharing session; the feature was never shipped.

## Why numbers are hard for an LLM

An LLM can write quiz questions for almost any subject. Math is the exception: the LLM can't guarantee a correct calculation, because it picks each word by probability.

:::note
**How an LLM sees numbers.** Text is turned into tokens, IDs from a fixed vocabulary, before the model reads it. GPT-4o has about 200,000 of them, but there are infinitely many numbers, so a long number is split into pieces: 1005 becomes 100 and 5. The model has to work out what 100 and 5 mean together.
:::

As in the [general pattern](/experience/viewsonic/generative-ai/quiz-general-pattern), I start from real questions. This generator makes multiple-choice questions.

## The pipeline

It's built with LangGraph and takes about 30 seconds. Streaming each part to the screen as soon as it's ready makes the wait feel shorter.

```mermaid
flowchart TD
  E[Sample question from database] --> G{Has a graph?}
  G -- yes --> R[Vision model describes the graph]
  G -- no --> N[New question and graph description]
  R --> N
  N -.-> S[SVG graph]
  N --> M[Math solver and options]
  S -.-> O[Question, options, answer, SVG]
  M --> O
```

1. **Collect real questions.** Sort them by grade and topic (geometry, algebra and so on), and keep a range of question types and difficulties to use as examples.
2. **Read the graph.** If the example has a graph, a vision model (GPT-4o mini) turns it into a text description.
3. **Write a new question,** without options and without solving it. If there is a graph, change its description to match the new question.
4. **Draw and solve in parallel.** If there is a graph, one branch draws it as SVG. The other finds the right answer and writes the options.
5. **Return the quiz:** the question, the options, the index of the right answer, and the SVG code when there is a graph.

## Drawing the graph as SVG

In 2024, the only way to generate an image was a diffusion model, and it was hard to control. It couldn't get a clock, a calendar or the number of apples on a table right, and the labels and numbers in a graph came out wrong.

My solution was to draw with code instead. SVG is code, and an LLM handles code much better than a diffusion model handles details. At the time, Claude 3.5 Sonnet was the only model that drew usable SVG.

## Solving with code

Before writing the options, two solvers try to find the right answer at the same time. Both use GPT-4o:

- **SymPy solver.** The LLM writes Python code with SymPy, a math library, and Python runs it. The code does the calculation, not the LLM.
- **LLM-only solver.** The LLM solves the question step by step (chain of thought). It's only the backup, since we can't trust an LLM with math homework.

The SymPy answer is used whenever its code runs successfully; otherwise the LLM-only answer is used. To get the answer out of the code, I ask the LLM to store it in a variable named `solution`, then read that variable after running the code:

```python
g_dict = {"solution": None}
exec(run_code, g_dict)

return str(g_dict["solution"])
```

With the answer known, the LLM writes the options. The first is always the right answer; the others are wrong on purpose, each meant to trick the student and make the question a real challenge.

![A geometry question with a right triangle drawn as SVG, followed by four options](/images/experience/viewsonic/generative-ai/quiz-math-example.webp "A generated question, captured from the website. The \"extdegree\" in the second option is a LaTeX degree sign that didn't render.")

## Examples

In each screenshot, the left side is the real question used as the example, and the right side is the question generated from it. The italic text under each graph is its description: read from the example's graph in step 2, then changed to match the new question in step 3.

![Left: a grade 3 question with a clock showing when a movie started. Right: a new question with an SVG clock showing when a dish started cooking](/images/experience/viewsonic/generative-ai/quiz-math-clock.webp "Grade 3, reading a clock. The movie became a dish, and the clock is drawn as SVG.")

![Left: a grade 8 question with a balance scale of squares labeled x and circles labeled 1. Right: a new question with two baskets of apples labeled x and oranges labeled 1](/images/experience/viewsonic/generative-ai/quiz-math-balance.webp "Grade 8, an equation as a model. The balance scale became two baskets of fruit.")

![Left: a box plot of points earned in a game. Right: a new box plot of the time taken in a cooking competition](/images/experience/viewsonic/generative-ai/quiz-math-box-plot.webp "A box plot, with a new story, new data and a new axis.")

Graphs of functions didn't work. The model drew a curve, but not the one in its own description:

![Left: part of a quadratic function graphed on a grid. Right: a generated cubic function whose curve doesn't match its description](/images/experience/viewsonic/generative-ai/quiz-math-function-fail.webp "A failure. The description says the cubic curve turns at (−1, 0) and crosses the y-axis at 2, but the drawn curve does neither, and the marked point (1, 3) isn't on it.")

## Lessons

- **LaTeX is risky.** I asked the LLM to write formulas in LaTeX, but it can make up LaTeX commands that don't exist.
- **Still needed.** In 2024 I expected newer LLMs to make all of this unnecessary. They haven't: an LLM is still not a calculator, so the answer should still come from code.
