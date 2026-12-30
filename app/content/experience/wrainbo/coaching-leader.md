---
title: Coaching Leader
summary: Built a mobile game where managers practise coaching conversations with virtual colleagues, and a web editor that let our team write those conversations without code.
period: 2017 – 2018
role: Full-stack Developer
tags: [Unity (C#), JavaScript, PHP (Laravel)]
tldr:
  - "Problem: our client BLG wanted an app where company employees train their leadership skills by practising hard conversations with their team, with new stories added often and without a new app release."
  - "What I did: built the Unity app and a web editor for writing branching conversations, designed the update system that downloads new stories inside the app without an app store update, and added computer-generated voice-over for early drafts."
  - "Result: shipped on iOS and Android for BLG, which still lists it on its website. The second story was written in the visual editor instead of a spreadsheet, and went out as an in-app download instead of a new app store release."
cover: /images/experience/wrainbo/coaching-leader/dialogue.webp
links:
  website: https://blg-lead.com/blg-experience/  # BLG's page for the app, the "BLG Pragmatic Leadership® Simulation"
status: Removed from the app stores
---

## What it is

Coaching Leader is a mobile app we built with our client BLG, for company employees who want to train their leadership skills. The player is a manager. Virtual colleagues come to them with problems about their relationship, their performance or their career, and the player chooses how to reply. BLG still presents it on its website as the [BLG Pragmatic Leadership® Simulation](https://blg-lead.com/blg-experience/).

Every reply changes two scores for that colleague: how **engaged** they are, and how much they **develop**. At the end of a session, a report compares the player's scores with a benchmark.

![A virtual colleague, Andrew, talking to the player in an office](/images/experience/wrainbo/coaching-leader/dialogue.webp)
![After a reply: the colleague's engagement and development have each gone up by 5%](/images/experience/wrainbo/coaching-leader/session-result.webp)
![The report: the player's engagement and development scores compared with a benchmark](/images/experience/wrainbo/coaching-leader/coaching-impact.webp)
![The virtual company's org chart, with how much each person supports the player](/images/experience/wrainbo/coaching-leader/org-chart.webp)

## One app, many stories

BLG needed many conversations, not one. So instead of hard-coding a single story, I built the app as a player for stories. Every story uses the same building blocks: dialogue lines, decisions, time and characters. A new story is new content, not new code, as long as it fits those blocks.

![The building blocks of a story: dialogue, decision, time and characters, plus a library, report, feedback and analysis](/images/experience/wrainbo/coaching-leader/adventure-module.png "Every story is built from the same blocks")

![Day 1: seven colleagues on an office floor plan, two of them greyed out](/images/experience/wrainbo/coaching-leader/choose-colleague.webp "Characters and time: who to talk to on day 1")
![A colleague waiting while the player picks one of two replies](/images/experience/wrainbo/coaching-leader/choose-reply.webp "Decision: how to reply")

![The app's home screen, with Coaching Leader next to another program, Agenda Mover](/images/experience/wrainbo/coaching-leader/app-home.png)
![The Coaching Leader page: a short library lesson, the simulation and an assessment](/images/experience/wrainbo/coaching-leader/app-course.png)

## Writing the conversations

A conversation is a branching story: each reply leads to a different next line, some replies only appear in certain situations, and a conversation can loop back. Someone has to write all of that, and the app has to read it.

### First try: a spreadsheet

We made two stories in total. I wrote the first one as a spreadsheet (a CSV file), one line of dialogue per row. Next to the text, each row had three extra columns:

- **What it changes:** for example, raise the colleague's engagement.
- **When it can appear:** a condition that must be true before this line is shown.
- **Where it goes next:** the row to jump to, which is how a conversation branches or loops back.

![A spreadsheet with one dialogue line per row and columns for effects, conditions and the next row](/images/experience/wrainbo/coaching-leader/editor-v1-csv.png "First try: a whole conversation in one spreadsheet")

![Ken, a virtual colleague, telling the player to understand each person's agenda first](/images/experience/wrainbo/coaching-leader/spreadsheet-line.webp "Row 9 of the spreadsheet, as the player sees it")

The app could read it, but people couldn't write it:

- I was the only person on the planet who knew how to use it. Even my colleagues found it too hard, let alone our client.
- The longer a story got, the harder it became to follow which row led where.
- Translating a story into another language was hard.

### Second try: a visual editor in the browser

So I built a web editor with [JointJS](https://www.jointjs.com/), a library for drawing diagrams. Each line of dialogue or choice is a box, and arrows show where each reply leads. Writers build a conversation by adding boxes and dragging arrows between them, and can see the whole story at once. It fixed all three problems of the spreadsheet, and we wrote the second story in it.

![The visual editor: boxes for questions and choices, connected by arrows](/images/experience/wrainbo/coaching-leader/editor-v2-jointjs.png "Second try: the same kind of conversation as boxes and arrows")

It had two problems of its own:

1. The conditions and effects were still typed by hand in a format I made up, and nothing checked them. One typo could break the whole story.
2. The editor drew every box at once, so the browser became slow and laggy with a medium-size story.

If I improved it today, I would start with the speed: draw only the boxes that are on screen and hide the rest, so the editor stays fast as a story grows.

## Adding stories without a new app release

Releasing a new app version through the App Store and Google Play takes time, and every user has to update. So I designed an update system inside the app instead: the stories are not packed into the app, the app downloads them.

The app keeps two kinds of downloads:

- **Characters:** the 3D character models, packed with Unity's AssetBundle format. iOS and Android each need their own copy.
- **Everything else:** settings, text, images and voice recordings, as zip files, one set per story.

The app checks for updates only when a player opens a story, not at startup, so nobody is forced to wait for a download they don't need. It tells the server which versions it already has, the server checks them, and the app downloads only the parts that changed.

A new story could reach players this way the moment it was ready, without going through the App Store and Google Play's official update process, which took a long time.

![Flow chart: the app sends the versions it has, the server checks them, and the app downloads only the characters or files that are out of date](/images/experience/wrainbo/coaching-leader/update-flow.png "How the app checks for new content")

## Hearing a story before recording it

Hiring voice actors is expensive, so you want the script right first. I used Amazon Polly, a text-to-speech service, to turn each script into computer-generated voice-over. The team could listen to a whole story and fix its pacing before recording the real voices.

## What I learned

- A tool only its author can use is not a tool. The visual editor was the first version other people could use.
- Anything people type by hand needs checking from day one.
- An editor that draws everything at once gets slower as content grows; draw only what is on screen.
