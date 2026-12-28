---
title: "Origami AR: turning a drawing into a 3D object"
summary: Point a phone at a drawing on paper and it stands up as a 3D object. I saw an app do this in 2020, wondered how it worked, and rebuilt the effect step by step.
section: tech-demo
date: Nov 2020
category: AR / Unity
tags: [Unity (C#), AR, HLSL]
cover: /images/projects/origami-ar.webp
links:
  github: https://github.com/hsinpa/PicKinetic_AR
  video: https://www.youtube.com/shorts/ripaFRcXeAY
---

## Why I made it

In 2020, I saw [RakugakiAR](https://whatever.co/work/rakugakiar/), a phone app that came out that summer. You draw something on paper, scan it with the camera, and the drawing comes to life on your desk.

I was curious about how they made it. How does a phone know which part of the picture is the drawing? And how does a flat drawing become a 3D object? I decided to find out by making a version of my own. Less than three months after the first commit, it worked on my phone.

::embed{src="https://www.youtube.com/watch?v=ripaFRcXeAY" title="Origami AR on a phone"}

In the video, the pink frame marks the area the app looks at, and the red line is the outline it has found. The outline updates while the camera moves. Pressing the button turns the drawing inside it into a 3D object.

## Solving it step by step

When I started, I didn't know how to do this. I only had a rough idea of the steps between a camera image and a 3D object. I took them one at a time, and only started the next step when the previous one worked:

```mermaid
flowchart TB
  photo["Camera image"] --> shrink["1. Shrink the image"]
  shrink --> lines["2. Find the lines"]
  lines --> shape["3. Find the whole shape"]
  shape --> mesh["4. Turn the shape into triangles"]
  mesh --> solid["5. Give it thickness"]
  solid --> object["3D object on the desk"]
```

### 1. Shrink the image

A camera image has millions of pixels, far more than the app needs to find a shape. It crops a square from the middle and makes two copies:

- **A color copy, 512 × 512 pixels.** This becomes the surface of the finished object.
- **A small gray copy, 64 × 64 pixels.** To find the shape, I check the image pixel by pixel on the phone's main processor (CPU). I was afraid that would slow the app down, so I shrank this copy to only 4,096 pixels.

![A photo of a face drawn on paper, with an orange square around the drawing](/images/projects/origami-ar-camera.webp "The camera image; the app keeps the orange square")
![The same drawing, cropped to a square](/images/projects/origami-ar-crop.webp "The cropped image")

### 2. Find the lines

The photo also has shadows, paper texture and noise, and the app should ignore all of them. Four filters run on the phone's graphics chip (GPU), one after another:

1. **Blur** removes the small noise.
2. **Sobel filter** finds edges: places where the brightness changes suddenly, such as a pen line.
3. **Threshold** makes every pixel either black or white: line or no line.
4. **Dilation** makes the lines thicker. A hand-drawn line often has small gaps, and this closes them for the next step.

![The drawing, blurred and at a low resolution](/images/projects/origami-ar-blur.webp "1. Blur")
![Faint gray outlines on black](/images/projects/origami-ar-edges.webp "2. Sobel filter: the edges")
![Thin white outlines on black, with small gaps](/images/projects/origami-ar-threshold.webp "3. Threshold: black or white")
![Thick white outlines on black, without the gaps](/images/projects/origami-ar-dilation.webp "4. Dilation: the gaps are closed")

### 3. Find the whole shape

The app now has lines, but it doesn't know yet what is inside the drawing and what is outside. Two algorithms find that out:

- **Moore neighborhood tracing** follows the line pixel by pixel until it is back at the start, which gives a closed outline. I tried several techniques before choosing this one, and followed [this tutorial](https://www.imageprocessingplace.com/downloads_V3/root_downloads/tutorials/contour_tracing_Abeer_George_Ghuneim/moore.html) by Abeer George Ghuneim.
- **Flood fill** turns the outline into a solid shape. It fills the background from the four corners, and the pixels it can't reach are the drawing.

The white bar at the top left of the pictures is not part of the drawing: it is the edge of the paper. The app traces from several sides and keeps only the largest outline, so the bar is gone in the solid shape.

![The thick lines in gray, with an orange outline around the outside](/images/projects/origami-ar-contour.webp "Tracing: the outline, in orange")
![A solid black shape of the drawing on white](/images/projects/origami-ar-mask.webp "Flood fill: the solid shape")

### 4. Turn the shape into triangles

The solid shape is still only pixels. A 3D object needs a mesh: a surface made of small triangles. I also wanted enough points inside it that the object could bend.

To turn the pixels into triangles, I used an algorithm called marching squares. I learned it from Sebastian Lague's video [Coding Adventure: Marching Cubes](https://www.youtube.com/watch?v=M3iI2l0ltbE), which shows the 3D version, and my grid code started from his.

![The shape filled with a grid of blue triangles](/images/projects/origami-ar-mesh.webp "The flat mesh; the next picture shows the black box up close")
![A close-up of the border, where the triangles follow the diagonal](/images/projects/origami-ar-mesh-detail.webp "Up close, with the border points in orange")

### 5. Give it thickness

The mesh is still flat. My idea was to copy it, move the copy back, and close the gap between the two:

1. Take the points along the border of the front, and sort them so that each point comes after its neighbor.
2. Copy these points to the back, and fill the space between the two borders with triangles. This makes the side.

The front and back show the color copy of the drawing. The side has its own texture, to make it look like the paper edge of a book.

![A blue front, a gray side and an orange back, apart from each other](/images/projects/origami-ar-parts.webp "The front, the side and the back")
![The three parts joined into one solid object](/images/projects/origami-ar-joined.webp "Joined into one object")

## Placing it on the desk

AR Foundation, Unity's library for augmented reality (AR), finds the surface of the desk. The app stands the object up where the drawing is, and reveals it from bottom to top.

Then the object slides around the desk by itself. It keeps changing direction a little, and turns away when there is no more surface in front of it.

![A face with a hat as a thick 3D object](/images/projects/origami-ar-toy-1.webp "The face from the steps above")
![An animal's head with round ears as a thick 3D object](/images/projects/origami-ar-toy-2.webp "An animal")
![A person with a helmet as a thick 3D object](/images/projects/origami-ar-toy-3.webp "A person with a helmet")

## Result

This project got me a job offer while I was working at HTC. I showed the demo to a friend who worked at [iStaging](https://www.istaging.com/en), a company that makes virtual tours and 3D tools, and then had an interview there for a senior programmer position. The offer came two hours after the interview. I didn't accept it.

I hadn't made the project to find a job. I made it for fun and for the feeling of accomplishment, and I never planned to release it as an app or make money from it. The code is on [GitHub](https://github.com/hsinpa/PicKinetic_AR), under the project's other name, PicKinetic AR.
