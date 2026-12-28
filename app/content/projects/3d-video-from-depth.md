---
title: Turning 2D video into 3D
summary: A small neural network estimates how far away everything in an ordinary 2D video is, and Unity turns each frame into a 3D mesh while the video plays.
section: tech-demo
date: Jul 2020
category: Machine learning / Unity
tags: [Unity (C#), Python (TensorFlow), HLSL]
cover: /images/projects/3d-video-from-depth.webp
links:
  github: https://github.com/hsinpa/3DImageProcessing
  video: https://youtu.be/TyrSDoyl7LU
---

## Why I made it

At HTC, I built a mode for [Viveport Video](/experience/htc/viveport-video) that lets you walk around inside a 360° video. It feels 3D, but the picture itself is still flat: nothing in it is really closer to you than anything else.

I wanted to make it much more realistic: true 3D, made from nothing but an ordinary 2D video. So in April 2020, while I was at HTC, I started this project.

## How it works

A 2D video has color, but no depth. A neural network looks at a frame and estimates the missing part as a depth map, a grayscale picture of how far away each point is. Unity then moves every point of the frame forward or back to match.

```mermaid
flowchart TB
  frame["Video frame"] --> network["Neural network"]
  network --> depth["Depth map"]
  depth --> mesh["3D mesh"]
  frame -- "color" --> mesh
```

## Teaching a network to see depth

I collected about 10,000 pairs of a photo and its depth map, mostly from public datasets, and shrank them all to 128 × 128 pixels. To get more samples out of the same photos, I used data augmentation: rotating, cropping and zooming each pair creates new training images from the original ones.

![A wooden study desk with dividers and a blue chair](/images/projects/3d-video-from-depth-photo.webp "A training photo")
![The same desk in grayscale, with the near divider almost black and the desks behind it light gray](/images/projects/3d-video-from-depth-depth.webp "Its depth map: black is near, white is far")

I wanted it to run on a phone, so I read the papers on MobileNetV2 and V3, two network architectures designed for mobile devices, and implemented them myself. Then I changed the architecture to fit my needs, and cut it to about half the parameters of the original MobileNet. That lowers the quality of the depth map but makes the network faster, and running smoothly was what mattered most to me.

At first, the training didn't work. The loss function, which measures how far the estimates are from the real depth maps, would not converge.

**That changed only when I combined MobileNet with UNet.** MobileNet shrinks a photo step by step to understand what is in it, and loses the details on the way. UNet adds connections that carry those details over to the part that draws the depth map. With both together, the loss finally converged, and the final training took about an hour.

## Running it in Unity

### Loading and updating the network

I trained the network in Python and exported it as an ONNX file, a common format for neural networks. Unity loads the file once, at the start, with Barracuda, its library for running neural networks on the graphics card.

While the video plays, the same loop repeats:

1. Take the current video frame, at 128 × 128 pixels, and give it to the network.
2. Run only a part of the network, then let Unity draw the next frame before continuing. One depth map is spread over several frames this way.
3. When the network is done, replace the old depth map with the new one, and start again with whatever frame the video is at now.

**Running the network in parts (step 2) keeps the video smooth.** Running all of it in one go makes some devices freeze for a while. Unity's coroutines prevent that: a coroutine is a function that can pause and continue on the next frame. This is the idea, shortened from my code:

```csharp
const int StepsPerFrame = 40;

IEnumerator EstimateDepth()
{
    isProcessing = true;

    using (var input = new Tensor(videoFrame, channels: 3))
    {
        IEnumerator network = worker.ExecuteAsync(input);
        int step = 0;

        while (network.MoveNext())
        {
            step++;

            if (step % StepsPerFrame == 0)
                yield return null; // pause here until the next frame
        }

        worker.PeekOutput().ToRenderTexture(depthMap);
    }

    isProcessing = false;
}
```

### From pixels to a mesh

The network works at 128 × 128 pixels, but the 3D picture is drawn at 256 × 256. It starts as a grid of points, one for each of those pixels. I drew it in two ways, both with a geometry shader, a small program that can create new shapes on the graphics card.

![A gray cat in 3D, built from small flat squares, with gaps all over its body and the keyboard beside it](/images/projects/3d-video-from-depth-pixels.webp "The pixel effect: every point is its own square")
![The same cat as a closed surface, with holes left only between the cat and the background](/images/projects/3d-video-from-depth-mesh.webp "The mesh effect: neighboring points are joined")

**The pixel effect** came first. Every point becomes a small square, like a bigger pixel. It looks like pixel art, but as soon as two neighboring points have a different depth, there is an empty gap between them.

**The mesh effect** joins each point to its neighbors, so the gaps close and the cat becomes one surface. This is the one I used for the video.

Not every gap should close, though. Between the cat's head and the wall, the depth jumps a lot, and forcing the mesh to close there makes the 3D model look worse than leaving a hole. So I set a limit: when neighboring points are too far apart, the mesh leaves the space empty.

### Rendering each frame

The rendering doesn't wait for the network. On every frame, it takes the current picture and the latest depth map, and draws the mesh in two steps:

1. **Place the points.** A compute shader, a program that does the same calculation for many points at once, gives each of the 65,536 points its color from the video and its position from the depth map.
2. **Draw the surface.** The geometry shader joins the points into the mesh.

The video, the depth map and the points all stay on the graphics card. My first version copied the points to the CPU to build the mesh there, and I removed that step.

Because the two run separately, the color is always current, but the depth can be slightly behind.

This is how the mesh looks in Unity:

::embed{src="https://www.youtube.com/watch?v=TyrSDoyl7LU&t=24s" title="A street video as a 3D mesh, in the Unity editor" ratio="4/3" thumb="sd"}

## Result

On a PC it ran at more than 60 fps, and on an Android phone at around 15. It didn't work on a Mac, because macOS doesn't support geometry shaders.

The 3D effect is there, but it isn't good enough. The depth map shows why. The network learned that the bottom of a picture is usually near and the top is far, but it hardly notices the people in between:

::embed{src="https://www.youtube.com/watch?v=Mu4h7Ssj3z8" title="The video next to the depth map the network estimates" thumb="sd"}

### Why the depth map fails

I think there are three reasons:

- **Too little training data.** 10,000 pairs were not enough, and they were not varied enough either. People can upload any kind of video, so the network often meets scenes unlike anything it was trained on.
- **Too small a network.** Cutting the parameters in half certainly hurt the quality too.
- **No link between frames.** The network estimates each frame on its own. I didn't give it an optical flow map, which shows how each pixel moves from one frame to the next, so the depth is not continuous and the mesh glitches as the video plays. The late depth probably adds to it.

## What I learned

- **UNet is extremely important** for this kind of training: without it, the network learned nothing.
- **A video is not like a single image.** Good depth for each frame is not enough; it also has to stay consistent from one frame to the next.
- **Mobile is hard.** I faced a dilemma: the depth map needed a bigger network, but a phone couldn't handle one. Even at half the size, it was still slow.
