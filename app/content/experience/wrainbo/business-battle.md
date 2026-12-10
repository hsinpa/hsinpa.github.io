---
title: Business Battle
summary: Built Wrainbo's own strategy game, where players run a small business in a fantasy world and learn one business idea in each of its 10 levels.
period: 2015 – 2017
role: Full-stack Developer
tags: [Unity (C#), PHP (Laravel), MVC]
tldr:
  - "Problem: business and economics are usually taught from textbooks. Wrainbo wanted students and the public to learn them by running a business in a game."
  - "What I did: built the Unity game (the market where players make and sell products, computer opponents at three skill levels, and a report after each game that shows what to improve) and the PHP server that stores player accounts and scores."
  - "Result: Gold at the 2017 International Serious Play Awards and Silver in Training magazine's 2017 e-learning design challenge."
cover: /images/experience/wrainbo/business-battle/gameplay.webp
links:
  video: https://www.youtube.com/watch?v=YH1rYUrCPMg
status: Removed from the App Store
---

## What it is

Business Battle is a strategy game set in a medieval fantasy world, and Wrainbo's own product. The player runs a small business: they make products like hats and cloaks, and sell them to humans, goblins and orcs.

The game has 10 levels, and each level teaches one business idea from economics, marketing, operations, finance or statistics. An in-game library explains each idea with a short lesson, a case and a quiz.

![The library: five books for economics, marketing, operations, finance and statistics](/images/experience/wrainbo/business-battle/library.webp)
![A library page explaining what a financial statement is](/images/experience/wrainbo/business-battle/concept-financial-statement.png)

## How a level works

Each level starts with a short story and a goal. In level 8, for example, goblin customers pay high prices but only one round later, so the goal is to keep enough cash while you wait to be paid.

![Level 8's story: the business grows, and a finance hero warns that goblins pay high prices but late](/images/experience/wrainbo/business-battle/level-context.png)
![Level 8's goal: manage your cash when customers take longer to pay](/images/experience/wrainbo/business-battle/level-objective.png)

Then the player plays a few rounds against an opponent. In each round they:

1. **Study the customers.** Each group of customers is a different size, wants different products, and pays a different price at a different speed.
2. **Decide what to make.** They can only make so much, and materials cost money, so the player has to choose how many of each product to make.
3. **Sell,** and see how much they earned compared with the opponent.

![A round: the player and the computer opponent selling to young goblins and female humans](/images/experience/wrainbo/business-battle/gameplay.webp "A round against the strongest computer opponent")

![Details of the young goblin customers: how many there are, how fast they pay and what they usually pay](/images/experience/wrainbo/business-battle/customer-info.png)
![Choosing how many hats and cloaks to make within the production capacity](/images/experience/wrainbo/business-battle/produce.png)

![A chart of how many hats and cloaks female customers buy at each price](/images/experience/wrainbo/business-battle/market-demand.png "Studying one customer group before deciding")

## Computer opponents

Each level is played against a computer opponent. I built it with three skill levels:

| Opponent | How it plays |
|---|---|
| Easy | Makes and prices products at random |
| Medium | Knows roughly how many to make and what to charge, but is a little off |
| Hard | Makes the right amount and charges the right price |

I also built a 1-vs-1 mode where two players compete live, with WebSockets keeping both games in sync, but it was not included in the released game.

## Learning from a loss

A game that teaches has to explain why you lost. After every game the player gets a personal report straight away. On a loss, it names the skills that went wrong, such as product mix or capacity planning, with a definition and a hint for each.

To find out what went wrong, the game runs small "what if" simulations on the player's own decisions (a micro-simulation). It replays the round with one unit more or one unit less sold, and with the price one step higher or lower, and compares the results. The changes that would have earned the most show the player where to improve.

![The loss screen: the player did badly on product mix, capacity planning and problem solving](/images/experience/wrainbo/business-battle/defeat-report.png)
![A definition and a hint for capacity planning and for problem solving](/images/experience/wrainbo/business-battle/feedback-hints.png)

## How I organised the code

Business Battle is where I learned to organise a Unity game with MVC (model–view–controller), a common way to split code into three parts:

- **Models** hold the game's data and rules, and send and load data from the server. I wrote that server too, in PHP with Laravel: it stores each player's account and scores.
- **Views** are what the player sees: the menus and the 3D objects in the scene.
- **Controllers** connect the two: they read the models and update the views.

![The three parts: controllers connect the models (server, data, game rules) and the views (menus and 3D objects)](/images/experience/wrainbo/business-battle/mvc.png)

The controllers don't call each other directly either. One controller announces that something happened, and any controller that cares reacts to it (the observer pattern). That way, adding a new part of the game doesn't mean changing the others.

![Controllers send and listen for events through one shared event dispatcher](/images/experience/wrainbo/business-battle/event-dispatcher.png "How controllers talk to each other")

## Results

- Won Gold at the 2017 International Serious Play Awards, and Silver for simulation design in [Training magazine's 2017 e-learning design challenge](https://trainingmag.com/training-magazine-names-2017-elearning-design-challenge-winners).
- Was a finalist at the [Learning 2016 Barracuda Bowl](https://learningnews.com/news/the-masie-center/2016/finalists-selected-for-learning-2016-barracuda-bowl/), where we pitched Wrainbo's vision and business model.
- Took the team to Dreamit Ventures' Fall 2016 class in Philadelphia.
