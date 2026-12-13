---
title: "WinWeed: grass drawn by the GPU"
summary: 100,000 curved, individually shaped grass blades at 60+ fps in Unity, drawn with GPU instancing; a side project I also brought into UNIVERSE.
section: tech-demo
date: 2023 – 2024
category: Graphics / Unity
tags: [Unity (C#), HLSL]
cover: /images/projects/grass-terrain.webp
links:
  github: https://github.com/hsinpa/WinWeed
  video: https://youtu.be/dQPCw7pxbWE
---

## What it is

Outdoor scenes look empty without grass. After watching a [GDC talk on the grass in Ghost of Tsushima](https://www.youtube.com/watch?v=Ibe1JBF5i5Y), I wanted something similar in [UNIVERSE](/experience/viewsonic/universe), ViewSonic's 3D virtual classroom. With ordinary 3D grass models, every plant is its own object with its own cost, so a scene can only afford a few. I wanted a whole field, so I wrote WinWeed as a side project.

In 2023 I brought the first version into UNIVERSE. In 2024 I made a second version that lets you paint grass onto any 3D object; it never went into UNIVERSE.

::embed{src="https://www.youtube.com/watch?v=dQPCw7pxbWE" title="Version 2: grass painted on uneven ground and 3D objects"}

## How it works

GPU instancing means sending one mesh to the graphics card once, plus a list of where and how to draw each copy. WinWeed sends that list with Unity's `DrawMeshInstancedIndirect`: 116 bytes per blade, holding its position, rotation, size and curve. Once the list is on the graphics card, the CPU only decides which parts of the field to draw.

On a 4th-gen Intel i5 with a GTX 1060, 100,000 blades run above 60 fps. The slow part is start-up: building the list for 100,000 blades takes 1–3 seconds, so it runs on background threads and the screen never freezes.

```mermaid
flowchart LR
  paint["Paint where<br/>grass grows"] --> blades["Build the blades<br/>(background threads)"]
  blades --> draw["Skip blades<br/>out of view"]
  draw --> bend["Bend blades<br/>in the shader"]
```

Every blade is drawn from the same tiny mesh: a flat, straight strip of two rectangles with a triangle on top, 7 vertices in all. What makes each blade different is its entry in that list.

![Seven points on a grid: A and B at the bottom, C and D above them, E and F higher, and G alone at the top](/images/projects/grass-terrain-blade-mesh.webp "The 7 vertices of one blade: rectangles A–D and C–F, then the tip G")

A straight blade looks like plastic, so each one follows its own Bezier curve, a smooth curve set by four points. The bottom point stays at the root, the second keeps the base upright, and the last two set where the tip leans and how strongly the blade arcs. The vertex shader moves every vertex of the straight strip onto that curve. Each blade is then coloured with a gradient from a dark root to a light tip, lit from both sides by the main light, and darkened by the scene's shadows.

Wind moves the same curve. The root stays still and the point near the base moves half as far as the top two, so a blade bends in the wind instead of tilting like a stick:

```hlsl
float3 wind = sin(_Time.z + rand) * 0.05 * u_wind_direction * u_wind_strength;

start_ctrl += wind * 0.5;
end_point  += wind;
end_ctrl   += wind;
```

## Version 1: a flat grid, used in UNIVERSE

- **Grid placement.** Grass grows on a flat floor: I set the size of a grid, and blades spawn at random points in its cells.
- **Parallel generation.** When the scene starts, parallel threads pick the points and give each blade its curve.
- **Frustum culling.** Grass outside the camera's view isn't drawn.
- **Level of detail.** Grass far from the camera is drawn with fewer blades.

::embed{src="https://www.youtube.com/watch?v=vK9uT4yyOks" title="Version 1: grass on a flat grid" thumb="sd"}

## Version 2: painting on 3D objects

- **Brush painting.** Grass is painted straight onto any 3D object with a collider, such as a hill or any model in the scene, not just a flat floor.
- **Raycasting.** Each brush stroke casts one ray at the center of the brush and 50 random rays inside it, and keeps the points they hit.
- **A snapping grid.** Painted points snap to a grid whose size is set in the Inspector, so painting over the same spot doesn't pile up more points.
- **KD-tree erasing.** The eraser finds the points under the brush with a KD-tree search, on a background thread.
- **Culling by chunk.** Blades are grouped into 2 m chunks, and only the chunks the camera sees are drawn, each with one instanced draw call.

![Rays from the brush landing on an uneven test surface in the Unity editor](/images/projects/grass-terrain-painting.webp "Painting: rays from the brush find the ground")

## Why it was removed from UNIVERSE

The grass was written for URP, one of Unity's render pipelines. Users could see it in UNIVERSE until the project moved back to Unity's built-in pipeline, and the grass wasn't ported.
