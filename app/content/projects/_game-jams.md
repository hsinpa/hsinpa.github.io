---
# Game jams on /projects (PAGE_DESIGN.md §5). Hackathons done with colleagues stay in that
# company's _company.md and are added to /projects by the loader, with a link to the company page.
# Global Game Jam pages before 2023 are archived and no longer open: don't link them.
# Cards say what the game is, not the features I built; I was the programmer at every jam, so the intro says it once (the User's call, Dec 2026).
hackathons:
  # The demo was deployed by a teammate, not me, so it may go offline: mark it in the summary once it does.
  - title: 墨墨陪伴 (Momo-creation), Epson Innovation Challenge 2025
    period: 2025
    summary: The challenge was to make something interesting with Epson's printers. We built an AI service that turns a short story idea into an illustrated picture book, ready to print. A ViewSonic colleague invited me, and the rest of the team were his classmates. It won an Honorable Mention.
    bullets:
      - "**I designed and built the LangGraph pipeline.** From a story idea and a page count, it refines the outline with the user, writes each page's text and scene, and Flux, an image-generation model, draws each scene."
      - "**A PDF ready to print.** The printed sheets are stacked on top of each other, so the pipeline places the pages in their own print order, not simply 1, 2, 3."
    tags: [LangGraph, GPT-4o, Flux]
    images:
      - src: /images/projects/game-jams/epson-2025-book-spread.webp
        alt: A printed picture book open on a page with a raccoon in a forest of butterflies, and its Chinese text on the facing page
      - src: /images/projects/game-jams/epson-2025-award.webp
        alt: Holding the Honorable Mention Award board of the 2025 Epson Innovation Challenge
      - src: /images/projects/game-jams/epson-2025-team-booth.webp
        alt: The five team members beside an Epson printer and a screen titled 墨墨陪伴：AI 創意童樂園
      - src: /images/projects/game-jams/epson-2025-team-working.webp
        alt: The team working on laptops around an Epson printer, behind a table sign reading 墨墨陪伴者
    links:
      demo: https://momo-ai-azure.vercel.app/momo-creation

  - title: Winter Worm Summer Grass, Global Game Jam
    period: 2023
    summary: A game set inside an insect's body.
    bullets:
      - "**My last jam with strangers.** It should be the last time I team up with randomly assigned teammates."
    tags: [Unity (C#)]
    images:
      - src: /images/projects/game-jams/ggj-2023-winter-worm.jpg
        alt: Game screen of a leaf with veins and spreading cells
    links:
      demo: https://cliffleecl.itch.io/winter-worm-summer-grass

  - title: Toxic Trip, Quarantine Game Jam
    period: 2020
    summary: A turn-based plague game where disease spreads from town to town. I also designed how it spreads.
    bullets:
      - Teamed up with the author of Church Era and an HTC colleague.
    tags: [Unity (C#)]
    images:
      - src: /images/projects/game-jams/toxic-trip.webp
        alt: A kingdom map with towns, hospitals and villagers, and a panel showing a town's population and infections
    links:
      demo: https://hsinpa.itch.io/toxic-trips

  - title: Volcano Worshiper, Taipei Fukushima Game Jam
    period: 2018
    summary: Players carry coloured water balls past volcanoes to an idol.
    bullets:
      - "**With my roommates.** The rest of the team was randomly assigned."
    tags: [Unity (C#)]
    images:
      - src: /images/projects/game-jams/volcano-worshiper.webp
        alt: Two players carrying coloured water balls past two volcanoes toward a red idol, with a countdown timer
    links:
      demo: https://idleman.itch.io/volcano-worshiper

  - title: 多多溢善, Kaohsiung Global Game Jam
    period: 2018
    summary: I built the levels and the story scenes.
    bullets:
      - "**The first jam that felt restrictive.** I joined randomly assigned teammates and couldn't work on the idea I was more interested in."
    tags: [Unity (C#)]
    images:
      - src: /images/projects/game-jams/duo-duo-yi-shan.webp
        alt: Title card of 多多溢善 with a robot and an old woman on either side of a heart, Team F, Global Game Jam 2018

  - title: Infested Dungeon, Kaohsiung Fukushima Game Jam
    period: 2016
    summary: A top-down shooter where you rescue hostages.
    bullets:
      - "**The same friend, plus one.** I teamed up again with my friend from Brick Escape, and brought a colleague from [Wrainbo](/experience/wrainbo)."
    tags: [Unity (C#)]
    images:
      - src: /images/projects/game-jams/infested-dungeon.webp
        alt: Pixel-art dungeon seen from above, with the player, enemies, a health bar and a virus meter
    links:
      demo: https://hsinpa.github.io/FukuGameJam2016/

  - title: Brick Escape, Kaohsiung Fukushima Game Jam
    period: 2015
    summary: A puzzle maze where you use every tool to guide your character out.
    bullets:
      - "**With a friend I met online.** We joined together, and three years later we became roommates in Taipei."
    tags: [Unity (C#)]

  - title: Light of the Dark, Hong Kong Global Game Jam
    period: 2015
    summary: My first game jam, a Limbo-style 2D platformer made by four students from City University of Hong Kong.
    bullets:
      - "**Nervous, but fun.** I brought a classmate along. I pitched using light to hide from and chase ghosts, but we went with a teammate's Limbo idea."
      - "**A bridge made of light.** Most of the level is fixed, so I spent most of my time on a light bridge the player walks on, a real challenge for me in 2015."
    tags: [Unity (C#)]
    images:
      - src: /images/projects/game-jams/light-of-the-dark.webp
        alt: Three team members in front of the Global Game Jam 2015 backdrop
---

A game jam is about finishing a game in two or three days. I always joined as the programmer, and what I liked most was the sense of accomplishment: a finished game, presented in front of everyone at the end.

With friends, a jam is a chance to try an idea you wouldn't dare to otherwise. With strangers, you often build someone else's idea, and I never kept working on any of these games afterwards. If I joined one today, I'd surely be the old guy in the room, so now I'd only go with friends.
