---
title: An architecture independent of the 3D scene
summary: Designed the architecture of UNIVERSE so that the UI and game logic don't depend on the 3D scene, and a room can be replaced without breaking anything.
period: 2021 – 2023
order: 1
role: Senior Unity Developer
tags: [Unity (C#)]
tldr:
  - "Problem: when the UI, the scripts and the 3D models share one scene, every room carries its own copy of the same UI and scripts."
  - "What I did: designed the whole architecture, and split the app so that one shared scene with the UI and scripts works with every 3D room."
  - "Result: a new room only needs a new 3D scene, and artists and programmers don't get in each other's way."
---

## What it is

UNIVERSE had a lobby and many rooms. In Unity, a place like that is a scene: a file that holds the 3D models, the lights, the UI and the game logic. If every room keeps all of that in one scene, the same UI and scripts are duplicated in each of them, and one change has to be repeated in every room. So I split ours in three.

## Three scenes instead of one

- **Art scene.** The room itself: models and lighting. Every room has its own. Ideally, only 3D designers and technical artists edit it.
- **Behavior scene.** All the game logic and the UI. There is only one, shared by every room.
- **Persistent scene.** Whatever has to live as long as the app does, such as the multiplayer connection.

Entering a room loads its art scene first, which replaces everything from the old room. The shared behavior scene then loads on top, in the background, and places your avatar.

```mermaid
flowchart TB
  join["Join a room"] --> art["Load its art scene,<br/>replacing the old room"]
  art --> behavior["Add the shared<br/>behavior scene"]
  behavior --> avatar["Place the avatar"]
```

Because the two are separate, a 3D space can also be added without a reload. For a group meeting, the meeting room's scene loads next to the current one and the avatars move there, while the UI keeps running.

The UI and the scripts never point at anything in the art scene, so each side can change without the other. A new 3D room is just a new art scene: the same behavior scene loads on top of it. It also means an artist and a programmer can work on the same room at the same time, in different files.

## What I would change

The behavior scene is the same for every room, but it still loads again each time someone changes rooms. I would keep it loaded and swap only the art scene.

It is also heavy, because almost every feature's UI sits in it: quizzes, the attendance list, the browser, the settings. Most of it is hidden until someone opens it, but it is already in memory, which wastes RAM and slows the loading.

The fix for that would be to turn each feature into an Addressable, Unity's way to load something only when it is needed. The [interior editor](/experience/viewsonic/universe/interior-editor) already loads its furniture like that.
