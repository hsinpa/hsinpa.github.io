---
title: "Katachi: a 3D engine from scratch"
summary: A small 3D engine for the browser that anyone can use with their own 3D models and shaders, built in six weeks. I started it while interviewing for a graphics job, failed the interview, and kept building.
section: tech-demo
date: 2021
category: Graphics / Web
tags: [WebGL, TypeScript, GLSL]
cover: /images/projects/katachi.jpg
links:
  demo: https://hsinpa.github.io/Katachi/
  github: https://github.com/hsinpa/Katachi
  video: https://youtu.be/xjgCAu2eq_8
---

## Why I made it

Why make a 3D engine when there are so many production-level ones out there? Partly because I enjoy reinventing the wheel, and partly because of an interview.

I started Katachi in April 2021, while I was interviewing for a graphics engineer job. I failed in the third round. They said my understanding of 3D graphics was not solid enough, and that I was not familiar with the basic render pipeline: the steps that turn a 3D scene into a picture. It enraged me, so I kept building until I understood how a 3D world is rendered, from the root.

Engines like Unity do the rendering for you. Katachi has no 3D engine underneath: only WebGL, the browser's basic way to talk to the graphics card, and two small libraries for the math and for reading 3D model files. Six weeks after the first commit, it could run the scene below.

::embed{src="https://hsinpa.github.io/Katachi/" title="Katachi demo: walk around a small temple" desktop="true"}

![A small temple with four brick pillars, trees and shadows](/images/projects/katachi.jpg "The demo scene")

You need a computer with a keyboard and a mouse for the demo. Click the scene to start: the ball begins to move, and you can walk with W, A, S and D and look around with the mouse. Click again to stop the ball.

## An engine for your own models and shaders

I designed Katachi as an engine that other people can use. The engine and the demo are separate code, and the temple is only an example. You give Katachi three things, and it draws the scene:

```mermaid
flowchart TB
  models["Your 3D models"] --> engine["Katachi"]
  scene["Your scene file:<br/>what goes where"] --> engine
  shaders["Your shaders:<br/>how it looks"] --> engine
  engine --> page["A 3D scene<br/>on your web page"]
```

- **Your own 3D models.** Katachi loads glTF, a common format that tools such as Blender can export. A scene file lists each model with its position, rotation, size and shininess.
- **Your own shaders.** Shaders are the small programs that decide how a surface looks. They are separate files, so you can change the look without touching the engine.
- **Data for your shaders.** The engine passes them the camera, light, shadows, textures and time, so you don't have to prepare them yourself.
- **Your own behavior.** The engine calls your code on every frame, so you can move objects, change colors or react to the visitor. The demo's ball moves this way.

The [README](https://github.com/hsinpa/Katachi#readme) explains how to set it up, with examples.

## How a scene is drawn

A graphics card only draws flat triangles. Everything that makes a picture look 3D has to be added on top, and in Katachi I wrote each of those steps myself. The pictures below show the same scene; only the shader file is different.

![The temple in plain, washed-out colors, with no shading](/images/projects/katachi-color.webp "1. Color only")
![The same temple with dark and bright sides, and bricks that look raised](/images/projects/katachi-light.webp "2. Light added")
![The same temple with shadows falling on the floor and the grass](/images/projects/katachi-shadow.webp "3. Shadows added")

- **Camera.** It turns a 3D world into a flat picture. Far things can look smaller (perspective) or keep their size (orthographic).
- **Light.** The Phong reflection model adds up three parts: a little light everywhere, more on surfaces that face the light, and a highlight on shiny ones.
- **Bumps.** The pillars are smooth. A normal map, an image that stores small bumps, makes the bricks look rough.

## Shadow mapping

A graphics card draws each object without knowing about the others, so it can't tell that a pillar stands between the light and the floor. Shadow mapping solves this by drawing every frame twice.

**First, from the light.** The engine puts a camera where the light is and draws the whole scene into a hidden 512 × 512 image. It doesn't need colors, only how far each point is from the light. That image is the shadow map.

![The island seen from above at an angle, in plain colors](/images/projects/katachi-light-view.webp "What the light sees")
![The same view in gray, where the tops of the pillars are darker than the ground](/images/projects/katachi-light-depth.webp "The shadow map: darker is closer to the light (contrast raised)")

**Then, from the visitor's camera.** For every pixel, the shader works out where that point would be in the light's image and compares two distances. If the point is farther from the light than the shadow map says, something is in the way, and the point is in shadow.

The basic idea is simple. Making it look right took four more steps:

- **Removing false shadows.** Distances are rounded, so a surface can seem to block its own light and get covered in dark stripes. A small tolerance in the comparison prevents that.
- **Softening the edges.** One check per pixel gives jagged edges. Katachi checks the 9 nearest points in the shadow map and averages them.
- **Moving the light with the camera.** The shadow map covers only a limited area, so the light follows the camera to keep the shadows near the visitor.
- **Adding ambient light.** In real life, light bounces off the ground and walls and reaches the back of an object. Simulating that was too complicated for me in 2021, so I added a small, equal amount of light to every surface. Without it, the places the sun can't reach would be completely black.

## Parent and child objects

Every object has a transform: its position, rotation and size. In a hierarchy, an object can also have a parent, and its transform is then measured from the parent instead of from the world. In the demo, the ball is a child of the black altar:

```mermaid
flowchart TB
  scene["Scene"] --> island["Island"]
  scene --> temple["Temple"]
  scene --> altar["Altar<br/>(parent)"]
  scene --> other["Tree, rocks"]
  altar --> ball["Ball<br/>(child)"]
```

The relationship works in one direction. When I move or rotate the parent, every child gets the same movement. When I change a child, nothing happens to the parent.

The demo shows both. When I rotate the altar, the ball moves around it in a circle. When I move the ball up and down, the altar is not affected.

![A red ball to the right of the temple](/images/projects/katachi-orbit-1.webp "1. Right of the altar")
![The ball, now pink and smaller, behind the altar on the left](/images/projects/katachi-orbit-2.webp "2. Behind it")
![The ball large and close to the viewer, in front of the altar](/images/projects/katachi-orbit-3.webp "3. In front of it")

A child stores only its transform relative to its parent. On every frame, the engine combines it with the parent's transform to get the child's position in the world.

## What I learned

I learned most of this from two sources: the book *WebGL Programming Guide: Interactive 3D Graphics Programming with WebGL*, and the website [WebGL Fundamentals](https://webglfundamentals.org/).

- **How a 3D picture is made,** mainly how the camera works.
- **What a material is.** Two shaders work as a pair: the vertex shader places the shape on the screen, and the fragment shader colors its pixels.
- **Rotation in 3D,** and quaternions, the math that engines use for it.
- **Smooth controls.** Moving the camera straight from JavaScript's keyboard events (`addEventListener`) is too slow. Katachi checks which keys are held down every time it draws a frame (`requestAnimationFrame`).
- **Instancing,** a way to draw many copies of an object with one draw call. I learned the concept while making Katachi, but building it would have taken too much time, so the engine still draws objects one by one. Two years later I used it in [WinWeed](/projects/grass-terrain) to draw 100,000 blades of grass.
