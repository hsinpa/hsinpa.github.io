---
title: Classroom interior editor
summary: A drag-and-drop editor, inspired by The Sims and Animal Crossing, that lets teachers design their own 3D classroom.
period: 2021 – 2023
order: 5
role: Senior Unity Developer
tags: [Unity (C#)]
tldr:
  - "Problem: every class is different, but a ready-made virtual classroom looks the same for everyone."
  - "What I did: built an editor where teachers place, rotate and stack furniture on a grid, then save the room and teach in it."
  - "Result: teachers can design their own classroom with no 3D skills, then open a class in it like in any other."
cover: /images/experience/viewsonic/universe/interior-editor.webp
links:
  video: https://www.youtube.com/watch?v=4W_hgxFudIM
---

## What it is

The interior editor turns an empty 3D room into a teacher's own classroom. The teacher picks desks, chairs and boards from a library of about 20 to 30 objects, drags them onto the floor, turns them, stacks them, and saves the room. From then on, the room works like any other classroom: open a class in it, and everyone walks in.

I wanted furnishing a room to feel like a game, not like a 3D tool. Animal Crossing was the reference for both our PM and me: she lent me her Nintendo Switch so I could try its house editor myself. The Sims was my other reference. I like making games, and a 3D room editor is close to one: how cool is it to build your own classroom and then teach in it? I built the editor alone; the icons and 3D models were made by others.

The editor ran only on Windows and macOS, because its controls were designed for mouse and keyboard. Once a room was saved, people on every platform could join a class in it.

![The editor from above: a classroom with rows of desks on a grid, and a furniture library along the bottom](/images/experience/viewsonic/universe/interior-editor.webp "57 seats placed, with the furniture library below")

::embed{src="https://www.youtube.com/watch?v=4W_hgxFudIM" title="Designing a classroom in the interior editor, from start to finish"}

## Everything on a grid

The floor is a grid of one-meter cells, and every object knows which cells it covers: a two-seat desk covers (0, 0) and (1, 0). That makes it simple to check whether something fits. Objects on a wall, such as a blackboard, snap to the same grid.

When the teacher turns an object, its cells turn with it. A rotation matrix moves each cell, and rounding puts it back exactly on the grid:

```cs
// Clockwise rotation, rounded back to whole cells
int x = Mathf.RoundToInt( Mathf.Cos(radian) * node.x + Mathf.Sin(radian) * node.y);
int y = Mathf.RoundToInt(-Mathf.Sin(radian) * node.x + Mathf.Cos(radian) * node.y);
```

## Stacking

Stacking wasn't in the spec, but an editor where things can only stand on the floor gets boring fast. I wanted to give it something foundational, a feature that opens up what people can make: technical constraints shouldn't limit the user's imagination. I polished it until it felt smooth, then showed it to our PM, who liked it, and it shipped.

Not everything stacks. An object with stacking turned on accepts another object of the same size or smaller; a larger one is refused, and the editor shows this with a visual cue. An object dropped on another is attached to it and sits on its top surface. If the spot isn't valid, it moves back to where it was or is removed.

A stack moves as one: move or turn the bottom object and everything on it follows. Lift an object off the stack and the objects on top of it come along.

![A chair stacked on a desk; the user turns the desk and the chair turns with it](/images/experience/viewsonic/universe/stack-rotate.webp "Turning a stack: the chair follows the desk")

::embed{src="https://www.youtube.com/watch?v=EuHqAn2trCY" title="Stacking objects in the interior editor"}

## From a saved file to a classroom

A saved room is a small piece of JSON, kept on disk and on the server. For each object it stores what it is, where it stands, which way it faces, what it sits on, and whether it is locked. A locked object can't be moved: every classroom needs a whiteboard to share screens on, so the whiteboard is locked by default. The 3D models are not in the file: each object only names its model, and Unity's Addressables loads it when needed and reuses it.

Once a room is saved, the teacher creates a class with it, just like with a normal classroom. The app then reads the JSON, builds the floor and roof, places every object, connects the ones people can interact with, sets the light, and lets the avatars in.

## Lessons

No single part was easy: rotation, wall objects, collision checks, stacking, saving the room to JSON and reading it back, and lighting were each hard in their own way. One thing I never got to was performance: every object adds its own draw call, one more request to the graphics card on every frame.

Teachers turned out to be the wrong audience. Most of them picked a ready-made room from our designers, and from what I saw, teachers rarely want to customize things. I think students would have enjoyed the editor more.
