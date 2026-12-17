---
name: ViewSonic
team: Generative AI
role: Senior Software Engineer
period:
  start: "Jan 2024"
  end: "Oct 2025"
location: Taiwan
logo: /images/logo/viewsonic_logo.jpg
summary: Built LLM agents for quiz generation, student tutoring and pull request review, and Vulkan super resolution for AirSync.
tags: [Python, LangGraph, Vulkan]
order: 2
# One section per topic, one card per Notion subpage. A card moves to its own file in this folder once its page is written.
# TODO(user): confirm the periods of the Others cards and the two 2024 quiz pages.

groups:
  - id: quiz-generator
    title: Quiz generator
    period: Jan 2024 – May 2025
    summary: The team's first feature makes quizzes that a teacher sends to the whole class from the IFP. We rebuilt it many times; these are what I learned along the way and refined into my own version.
  - id: chatbot-as-teacher
    title: Chatbot as teacher
    period: Jan – Feb 2025
    summary: An AI tutor inside ClassSwift, ViewSonic's classroom app. For each multiple-choice question the teacher sends, a student can chat with it to understand the material. I handled the whole backend, from the servers to the API schema.
  - id: pull-request-agent
    title: Pull request agent
    period: Jun 2025
    summary: A code review bot for GitHub pull requests, built in 2025 as a fixed pipeline of LLM calls inside a GitHub Action. That approach is now outdated. Today an agent harness such as Claude Code does the review itself, reading whatever code it needs.
    links:
      github: https://github.com/hsinpa/PR_AUTO
  - id: super-resolution
    title: Super resolution for AirSync
    period: Aug – Oct 2025
    summary: A collaboration with AirSync, another ViewSonic team, whose service streams video to the IFP, such as a shared computer screen. Upscaling to 4K was one of their most requested features, and I took it from an AI model to a real-time Vulkan pipeline.
    links:
      video: https://www.youtube.com/watch?v=bJpLUpFIUko
  - id: tech-sharing
    title: Tech sharing
    period: Jan 2024 – Oct 2025
    summary: Talks open to the whole department and required for the AI team. Each one takes a model or technique apart, from the paper down to the code.
  - id: others
    title: Others
    period: 2024 – 2025
    summary: Smaller pieces for the team's LLM products.
---

The Generative AI team's goal was to help ViewSonic sell its large classroom touch screens, Interactive Flat-Panel Displays (IFPs), and ClassSwift, the classroom app that runs on them. Our AI features came with every ClassSwift purchase as a selling point: quizzes written by large language models (LLMs), and an AI tutor that students can ask about each question. Teachers generated about 2,000 quiz questions a day in Chinese and English alone.

I had been interested in AI for a long time, but this was my first chance to work with LLMs. When my boss asked me to join the team, I felt bad about leaving UNIVERSE, but I still took the chance.

## What happened to the team

Most of what we built was ClassSwift's education content: quizzes, the AI tutor, and an evaluation of each student's performance from their quiz scores.

In January 2025, the team moved out of the department we had shared with ClassSwift and into the software support department. That department works as the company's software factory: any team that needs software comes to it for help. The ClassSwift work wound down over the next few months instead of stopping at once.

| When | What happened |
|---|---|
| Jan 2024 | I joined the team |
| Dec 2024 | The team lead changed |
| Jan 2025 | The team moved to the software support department |
| Apr 2025 | The last ClassSwift task ended |
| Jun – Oct 2025 | Smaller projects: pull request agent, super resolution |
| Oct 2025 | I transferred to the Infrastructure team |

After April, the team had little left to do, and the software factory model didn't bring new work. For an AI team, it has a catch. An AI feature is usually the heart of a product, and few teams want someone else to build their core feature. Calling a closed-source LLM is no harder than calling any other API, so the product teams built their own AI features instead of coming to us.

What I take from it: an AI team works best inside the product it serves. Moved out into a shared service, it loses the work that matters most.
