---
title: Tree as Generation
summary: A random tree that grows in the browser, with branches you can drag. The heavy calculation runs in the background, so the page stays free to draw and follow the mouse.
section: tech-demo
date: 2023 – 2024
category: Generative art / Web
tags: [TypeScript, Web Workers, PixiJS]
cover: /images/projects/tree-as-generation.webp
links:
  demo: https://hsinpa.github.io/Tree-as-generative/
  github: https://github.com/hsinpa/Tree-as-generative
---

## What it is

Around early 2023, generative art (art made by code) was quite popular, and I wanted to create a piece of my own that people could also play with.

- **The tree is random.** Every time the demo loads, you get a different tree with different leaves.
- **You can move the branches.** Drag a white circle and the branch follows your mouse. Let go and it returns to its place. You need a computer with a mouse for this.

::embed{src="https://hsinpa.github.io/Tree-as-generative/" title="Tree as Generation demo: drag a white circle to move a branch" ratio="4/3" desktop="true"}

![A tree with orange leaves, with white circles at the ends of its branches](/images/projects/tree-as-generation.webp "One generated tree. The white circles are the points you can drag")

I wrote the first version in February and March 2023. It was super slow, and I could see glitches between the branches when I moved them. The page had to do everything at once: calculate the tree, follow the mouse and draw.

In November 2024 I came back and rebuilt it. The calculation now runs in the background, in web workers, and the drawing uses PixiJS, a 2D library that draws with the graphics card.

## How the tree grows

I learned the method, space colonization, from [a Coding Train video](https://www.youtube.com/watch?v=kKT0v3qhIQY). The tree is made of many short, straight pieces, and it grows piece by piece toward random points:

![Blue points scattered over the top of the picture, with a thin straight trunk below them](/images/projects/tree-as-generation-stage-1.webp "1. Points and a trunk")
![Branches spreading into the points, with the points near them gone](/images/projects/tree-as-generation-stage-2.webp "2. Branches grow toward the points")
![A full tree without leaves, and no points left](/images/projects/tree-as-generation-stage-3.webp "3. No points left")

1. Place about 300 random points where the top of the tree will be, and grow a straight trunk toward them.
2. Each point pulls on the piece of the tree closest to it. Every piece that is pulled grows a new piece in that direction. If several points pull on it, it grows toward the middle of them.
3. When a branch reaches a point, remove the point.
4. Repeat steps 2 and 3 until the tree stops growing.

Branches get thicker toward the trunk, and the leaves are placed at random on the thin ones.

## KD-tree

In step 2, every point has to find the piece of the tree closest to it, again and again while the tree grows. The simple way is to measure the distance to every piece. That gets slow, because smooth branches need many short pieces.

But a point only needs to look at the pieces near it. A KD-tree is a way to store positions so that the ones in a certain area can be found quickly, without checking all the others.

![A circle around one black point. Ten pieces inside the circle are blue, and the rest of the tree is gray](/images/projects/tree-as-generation-search.webp "The black point only checks the blue pieces, and pulls on the closest one")

In 30 test trees, this left out about 98% of the pieces.

## Moving the work to web workers

A web page normally does one thing at a time, on what is called the main thread. While it is busy with a long calculation, it can't draw or react to the mouse, so the page freezes. How bad it gets depends on the visitor's computer: a tree that is quick to calculate on mine can be slow on an older one.

A web worker runs code in the background, next to the main thread. The two can't share their work directly, so they send each other messages. I use two workers:

```mermaid
flowchart TB
  main["Main thread<br/>mouse, rendering"]
  main -->|"screen size"| gen["Generation worker<br/>grows the tree once"]
  gen -->|"finished tree"| main
  main -->|"tree, then<br/>mouse position"| kin["Kinematic worker<br/>moves the branches"]
  kin -->|"new branch positions"| main
```

- **Generation worker.** It grows the tree once, when the page loads.
- **Kinematic worker.** It calculates where every branch goes while you drag it, and after you let go.
- **Main thread.** It follows the mouse and draws the tree.

The main thread never waits for a worker. If the new positions are not ready yet, it draws the last ones it received. It also asks for new positions only after the last answer has arrived, so requests don't pile up on a slow computer:

```ts
// Simplified from SC_Director_V2.ts
update() {
  if (dragging && workerIsFree) {
    workerIsFree = false;
    kinematicWorker.postMessage({ branch_id, x: mouse.x, y: mouse.y });
  }

  canvas.render();
}

onWorkerMessage(tree) {
  canvas.setBranches(tree);
  workerIsFree = true;
}
```

Sending messages is not the fastest way, because the whole tree is copied every time. I chose it because it is the most straightforward.

## Moving a branch

When you drag a branch, the rest of the tree has to move in a believable way. That takes two steps.

![The lower left branch of a tree, at rest](/images/projects/tree-as-generation-rest.webp "At rest")
![The same branch pulled down, with its smaller branches and leaves moved along](/images/projects/tree-as-generation-dragged.webp "The tip is dragged down")

**First, the branch you drag (inverse kinematics).** The only thing we know is where its tip should be: at the mouse. So the calculation starts at the tip and works back toward the trunk, turning each piece to follow the one before it. Thick pieces turn less than thin ones, so a thin branch bends more than the trunk. Every piece also keeps its length, so the branch bends but doesn't stretch.

**Then, everything attached to it (forward kinematics).** This goes the other way, from the trunk out to the tips. When a piece turns, the smaller branches growing from it turn by the same amount, and their leaves move with them.

When you let go, the tree returns to its original shape, quickly at first and then more slowly, so it doesn't snap back.
