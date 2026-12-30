---
title: Turning 2D video into 3D
summary: A small neural network estimates how far away everything in an ordinary 2D video is, and Unity turns each frame into a 3D mesh while the video plays.
section: tech-demo
date: Jul 2020
category: Computer vision / Unity
tags: [Unity (C#), Python (TensorFlow), HLSL]
cover: /images/projects/3d-video-from-depth.webp
links:
  github: https://github.com/hsinpa/3DImageProcessing
  video: https://youtu.be/TyrSDoyl7LU
---

## Why I made it

At HTC, I built a mode for [Viveport Video](/experience/htc/viveport-video) that lets you walk around inside a 360° video. It feels 3D, but the picture itself is still flat: nothing in it is really closer to you than anything else.

I wanted to go further and create real depth from an ordinary 2D video. The goal was a feature that customers could simply turn on: their existing videos would become 3D, with no special camera and nothing to prepare. I started this project in April 2020, while I was at HTC, to find out how close I could get. It did not reach that goal; the reasons are at the end of this page.

## How it works

A 2D video has color, but no depth. A neural network estimates the missing depth from a frame and outputs it as a depth map: a grayscale image where the brightness of each pixel shows its distance from the camera. Unity then uses that distance to move each point of the frame forward or back.

```mermaid
flowchart TB
  frame["Video frame"] --> network["Neural network"]
  network --> depth["Depth map"]
  depth --> mesh["3D mesh"]
  frame -- "texture" --> mesh
```

## Training a CNN for depth estimation

I have been teaching myself convolutional neural networks (CNNs), the kind of network used for images, since 2018, through online university courses and my own experiments with VAEs and GANs, two kinds of networks that generate images. This project applied that knowledge to a harder computer vision problem: estimating depth from a single image, with a network small enough to run on a phone.

### Collecting the data

The network learns from pairs: a photo and its depth map. I collected about 10,000 of them, mostly from datasets that students and researchers had published with their work. About 70% are street scenes. The rest are mostly indoor rooms and people, plus a small set of 3D scenes rendered in Blender.

![A café corner with a white chair in front and a table with two wooden chairs behind it](/images/projects/3d-video-from-depth-photo.webp "A training photo")
![The same café in grayscale, with the front chair almost black and the wall behind the table almost white](/images/projects/3d-video-from-depth-depth.webp "Its depth map: black is near, white is far")

### Cleaning the data

Every source had its own format, so I wrote Python scripts to turn them all into the same kind of pair:

- **Split.** The street photos came with the photo and its depth map side by side in one image, so I cut them apart.
- **Convert color to grayscale.** Some depth maps showed distance as colors, from blue to red. I developed my own formula to recover the depth: it compares the red and blue in each pixel, and treats the darkest reds and blues, at the two ends of the scale, separately.
- **Resize.** Every image became 128 × 128 pixels, the input size of the network.

![The café depth map in colors, with the front chair red, the table yellow and green, and the far wall dark blue](/images/projects/3d-video-from-depth-depth-color.webp "Before: depth as colors, red is near and blue is far (recreated example)")
![The same depth map in grayscale, with every chair and the table clearly visible](/images/projects/3d-video-from-depth-depth-gray.webp "After: the grayscale depth map from my formula")

To get more samples out of the same photos, I also used data augmentation: rotating, cropping and zooming each pair creates new training images from the original ones.

### Designing the network

I chose MobileNet for its speed on mobile devices. I read the papers on MobileNetV2 and V3 and implemented the network myself. The original is designed to classify images, so I adapted it to produce a depth map:

```mermaid
block
  columns 3
  photo["Photo"] space depth["Depth map"]
  space:3
  e64["64 × 64"] space d64["64 × 64"]
  space:3
  e32["32 × 32"] space d32["32 × 32"]
  space:3
  e16["16 × 16"] space d16["16 × 16"]
  space:3
  e8["8 × 8"] space d8["8 × 8"]
  space:3
  space e4["4 × 4"] space
  photo --> e64
  e64 --> e32
  e32 --> e16
  e16 --> e8
  e8 --> e4
  e4 --> d8
  d8 --> d16
  d16 --> d32
  d32 --> d64
  d64 --> depth
  e64 -- "UNet" --> d64
  e32 -- "UNet" --> d32
  e16 -- "UNet" --> d16
  e8 -- "UNet" --> d8
```

- **The encoder (left) is a smaller MobileNet.** I removed the final layers that name what is in the photo, and some of the repeated blocks. It has about 1.5 million parameters; the full MobileNetV2 has 3.5 million. This trades some depth quality for speed, which was the priority on a phone.
- **The decoder (right) is my addition.** It takes the small 4 × 4 result and enlarges it step by step, back to a full depth map.
- **The connections between them come from UNet.** They turned out to be essential, as described below.

### Choosing the loss function

The loss function measures how wrong each estimate is, and the network learns by making that number smaller. I used the one from [DenseDepth](https://arxiv.org/abs/1812.11941), a 2018 paper on estimating depth from a single photo. It compares three things: the depth of each pixel, the edges of objects, and the overall structure of the picture.

### Fixing the training with UNet

In the first versions, the loss did not converge and the depth maps were unusable. I tested different decoders, data scaling and loss functions, and none of them solved it.

**The solution was to combine MobileNet with UNet.** The encoder loses detail each time it shrinks the photo, and the decoder cannot recover it from the 4 × 4 result alone. UNet's connections pass that detail directly to the decoder. With them in place, the loss converged, and the final training took about an hour.

### Comparing residual and dense blocks

Once the training converged, I built the decoder with two kinds of blocks and compared them:

| | Residual block | Dense block |
|---|---|---|
| How layers connect | Adds the input to the output | Stacks the input onto the output |
| Channels | Stay the same | Grow with every layer |
| Loss | Slightly higher | About 5% lower |
| Runs in Unity | Yes | Not supported at the time |

The dense block was slightly more accurate, but Barracuda, Unity's library for running neural networks, did not support it at the time. I chose the residual block, because the network had to run in Unity.

## Running it in Unity

### Loading and updating the network

I trained the network in Python and exported it as an ONNX file, a common format for neural networks. Unity loads the file once, at the start, with Barracuda, which runs it on the graphics card.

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
- **Too small a network.** Cutting more than half of MobileNet certainly hurt the quality too.
- **No link between frames.** The network estimates each frame on its own. I didn't give it an optical flow map, which shows how each pixel moves from one frame to the next, so the depth is not continuous and the mesh glitches as the video plays. The late depth probably adds to it.

## What I learned

- **UNet is extremely important** for this kind of training: without it, the network learned nothing.
- **A video is not like a single image.** Good depth for each frame is not enough; it also has to stay consistent from one frame to the next.
- **Mobile is hard.** I faced a dilemma: the depth map needed a bigger network, but a phone couldn't handle one. Even at half the size, it was still slow.
