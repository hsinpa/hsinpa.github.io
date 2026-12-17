---
title: "Super resolution: development roadmap"
summary: Three tries at upscaling live video to 4K on the IFP, from an AI model too slow for real time to a Vulkan pipeline that keeps up with playback.
period: Aug – Oct 2025
role: Senior Software Engineer
group: super-resolution
tags: [Vulkan, C++, Android]
cover: /images/experience/viewsonic/generative-ai/sr-output-4k.webp
# Device specs from ViewSonic's IFP7552 spec sheet. The "3.6 FLOP" heard from AirSync has no known unit: leave it out.
# "An IFP over 52 inches" is the User's figure, not the 75" of the IFP7552: keep it.
# No Result bullet on purpose (PAGE_DESIGN.md §7).
tldr:
  - "Problem: AirSync wanted screens shared to the large classroom touch screen, the Interactive Flat-Panel Display (IFP), shown sharper at 4K, in real time, on the IFP's modest GPU."
  - "What I did: tried an AI upscaling model first, found it took over a second per frame, and switched to a GPU pipeline in Vulkan: a hardware upscale followed by an unsharp-mask shader that handles any resolution or aspect ratio."
metrics:
  - value: "1 s"
    label: or more per frame with the AI model (Phase 1)
  - value: "50 ms"
    label: or less per frame with the Vulkan shader (Phase 2)
  - value: "20×"
    label: faster, at least, without the model
---

:::note
**What is AirSync.** A ViewSonic app that shares a computer screen to the IFP. The screen travels as a live video stream over WebRTC, the technology browsers use for video calls.
:::

Leaving ClassSwift meant our team needed a new project, so our director pointed us at the rest of ViewSonic: which products could AI make better? AirSync already had a wish list, and near the top was super resolution: take a shared 1080p screen and show it on the IFP at 4K, sharper than a plain stretch.

On paper it's a classic AI task. The catch was where it had to run: on every frame of a live stream, around 30 a second, on this IFP:

| Device | CPU | GPU | RAM | OS |
|---|---|---|---|---|
| IFP7552-1A | 4× ARM Cortex-A73 | ARM Mali-G52 MC2 | 4 GB | Android 9 |

It is a low-spec device, but it is also the model most of the market uses, so whatever I built had to run on it.

It took three phases to get there.

## Phase 1: an AI model

On an AI team, the natural first try is a small pretrained model. After testing a few, I picked [NCNet](https://github.com/Algolzw/NCNet/tree/main), a small convolutional network for super resolution, and ran it with [LiteRT](https://ai.google.dev/edge/litert) (TensorFlow Lite), because it would eventually run on Android.

I chose NCNet because I believed it was faster to scale the image to 4K first and then sharpen it with a few network layers. That turned out wrong: any model-based upscale was much slower than letting the GPU's hardware stretch the image, as I found out later in Vulkan.

We ran demos in Python and measured quality with PSNR, a standard score of how close an upscaled image is to the real high-resolution one. Then we moved to Android in Java. There, each frame has to travel from Android's image object (a bitmap) into the raw bytes the model reads, and back:

```mermaid
flowchart TB
  T[Read the video texture] --> B[Bitmap to byte buffer] --> M[Run the model in LiteRT] --> O[Byte buffer to bitmap] --> R[Write pixels back to the texture]
```

Each frame took at least a second, far too slow for live video. For a 4K result the input had to be 1080p; a smaller input runs faster but looks much worse. Copying between bitmap and byte buffer took time too, most of all on the way back, since the output has many times more pixels than the input.

:::note
I ran the model on both the GPU and the NPU (the chip's AI accelerator). Which was faster depended on the device: on my Pixel 5 the GPU was twice as fast, on the IFP the NPU was.
:::

What the model did well, and what ruled it out:

- **Better.** It works from a low-resolution input, so the stream needs less bandwidth, and its result scored about 2 dB higher in PSNR than image processing.
- **Worse.** Slow inference on a weak device, the bitmap copies around it, a fixed input and output size, and it hallucinates on text.

Realizing it would never reach 30 frames a second, I moved to classic image processing on the GPU, written in Vulkan, the low-level graphics API on Android.

## Phase 2: a Vulkan compute shader

A model takes too long on this hardware, and its fixed input size doesn't fit streaming, where a user can share a screen of any resolution. So I went back to the GPU.

### Bicubic and Lanczos resampling

I started simple: maybe a bicubic resample would do. It wouldn't match the model, but it would beat a plain bilinear stretch, and resampling is what a GPU is built for.

```glsl
vec4 cubic(float v){
    vec4 n = vec4(1.0, 2.0, 3.0, 4.0) - v;
    vec4 s = n * n * n;
    float x = s.x;
    float y = s.y - 4.0 * s.x;
    float z = s.z - 4.0 * s.y + 6.0 * s.x;
    float w = 6.0 - x - y - z;
    return vec4(x, y, z, w) * (1.0/6.0);
}
```

Both bicubic and Lanczos turned out heavy in a shader: many multiplications and texture reads per pixel. The shader alone took 200 ms per frame on the IFP.

### Upscale, then unsharp mask

Unsharp masking is the sharpening filter Photoshop has used for years: blur the image, subtract the blur to find the edges, and add those edges back, stronger. I split the work into two passes:

1. **Upscale** with Vulkan's image copy (`vkCmdBlitImage`), which lets the GPU's hardware stretch the image to 4K with bilinear filtering, faster than any shader I could write.
2. **Sharpen** with an unsharp-mask compute shader.

```mermaid
flowchart TB
  T[Read the video texture] --> B[Bitmap to byte buffer] --> U[Upscale to 4K with a blit] --> S[Unsharp mask] --> O[Byte buffer to bitmap] --> R[Write pixels back to the texture]
```

The shader works on 8×8 tiles. Each tile first loads its pixels' brightness, plus a one-pixel border, into shared memory (`sLum`, indexed by `SIDX`), so neighbouring pixels are read from fast memory instead of the image. Then, for each pixel, it measures how much the pixel stands out from its neighbours and adds that back, scaled by a strength setting (`alpha`):

```glsl
// local coords (+1 for the border)
int sx = int(gl_LocalInvocationID.x) + 1;
int sy = int(gl_LocalInvocationID.y) + 1;

float c = sLum[SIDX(sx, sy)];

// 3x3 mean
float r0 = sLum[SIDX(sx-1, sy-1)] + sLum[SIDX(sx, sy-1)] + sLum[SIDX(sx+1, sy-1)];
float r1 = sLum[SIDX(sx-1, sy  )] + c                     + sLum[SIDX(sx+1, sy  )];
float r2 = sLum[SIDX(sx-1, sy+1)] + sLum[SIDX(sx, sy+1)] + sLum[SIDX(sx+1, sy+1)];
float mean = (r0 + r1 + r2) * INV9;

// 4-tap Laplacian: how much this pixel stands out from its neighbours
float lap = 4.0 * c
    - sLum[SIDX(sx,   sy-1)]
    - sLum[SIDX(sx,   sy+1)]
    - sLum[SIDX(sx-1, sy  )]
    - sLum[SIDX(sx+1, sy  )];

vec3 src  = imageLoad(inputImage, gid).rgb;
vec3 outC = clamp(src + pc.alpha * lap * mean, 0.0, 1.0);
imageStore(outputImage, gid, vec4(outC, 1.0));
```

The two passes took under 50 ms per frame. Now the slow part was the copy from bitmap to byte buffer and back, which costs even more in a real-time app.

## Phase 3: real time with AHardwareBuffer

To skip those copies, the frame has to stay on the GPU from the video decoder to the screen. Android allows this with an `AHardwareBuffer`: a block of GPU memory that Java and C++ can both point to, so Java hands each decoded frame to Vulkan without copying it. Android's video decoder gives frames in YUV, a color format Vulkan can't read on older devices, so the pipeline needs Android 9 (API level 28) or later and is off on older IFPs.

Java gets each decoded frame in a callback and passes it to C++, which runs the whole pipeline on the GPU:

```java
@Override
public void onImageAvailable(ImageReader reader) {
    Image img = reader.acquireLatestImage();
    if (img == null) return;

    try {
        HardwareBuffer hb = img.getHardwareBuffer();
        if (hb != null) {
            try {
                nativeProcessVideoFrame(hb); // C++ finishes before close
            } finally {
                hb.close();
            }
        }
    } finally {
        img.close();
    }
}
```

For every frame, C++ does this:

```mermaid
flowchart TB
  H[Decoded frame in YUV] --> C[Convert to RGB and upscale] --> U[Unsharp mask] --> P[Fit to the screen] --> W[Show on the Android Surface]
```

Vulkan converts YUV to RGB as it reads the frame, with the GPU's built-in conversion, so no shader of mine has to do it. At start-up, Vulkan is tied once to the app's Android Surface, the area of the screen the video plays in, so whatever the pipeline draws appears there.

### Any size, any aspect ratio

AirSync can't control the size of the stream: each client sends its own resolution and aspect ratio, and it can change at any time. Since AirSync is mostly used to share slides and other mostly still screens, I recorded myself browsing the web and scaled the video to 1920×1080, 1280×720 and 640×640 for testing.

The last step fits the frame inside the screen and centers it, leaving black bars where the aspect ratio differs:

```cpp
const float scale = std::min(sw / (float)srcW, sh / (float)srcH);
const int32_t dstW = std::max(1, (int32_t)std::lround(srcW * scale));
const int32_t dstH = std::max(1, (int32_t)std::lround(srcH * scale));

const int32_t dstX0 = (sw - dstW) / 2;
const int32_t dstY0 = (sh - dstH) / 2;

VkImageBlit blit{};
blit.srcOffsets[1] = { srcW, srcH, 1 };
blit.dstOffsets[0] = { dstX0, dstY0, 0 };
blit.dstOffsets[1] = { dstX0 + dstW, dstY0 + dstH, 1 };
```

I did this in C++ rather than in the shader because the unsharp mask is a compute shader with a fixed output size; resizing is easier with a copy or a vertex and fragment shader.

I didn't time each frame in this phase, because it ran smoothly while playing video on the IFP. WebRTC streaming should behave the same, since it also draws to an Android Surface; connecting it was the AirSync team's part.

## Seeing it work

### One frame, off and on

A close-up of one 720p frame, a diagram from a paper. With the feature off, the IFP simply stretches the frame to 4K; with it on, the frame goes through the pipeline. Both are shown at the same size:

![A 720p frame stretched to 4K: the box labels "Refinement and Reconstruction" and "Upsampling" are soft and blurred](/images/experience/viewsonic/generative-ai/sr-off.webp "Off: the 720p frame, stretched to 4K")

![The same area after the pipeline: the same labels have crisp letters and sharp box edges](/images/experience/viewsonic/generative-ai/sr-on.webp "On: after the upscale and unsharp mask")

Unsharp masking can't rescue anything below 720p: on an IFP over 52 inches, it is simply too blurry.

### On video, at run time

The pipeline runs on every frame while the video plays, not as a step before it. In this recording, the feature is on throughout, and the source switches between the three test resolutions mid-playback; the output keeps up and refits the screen each time:

::embed{src="https://www.youtube.com/watch?v=bJpLUpFIUko" title="Super resolution on video, switching resolution in real time"}

## Lessons

I really enjoyed working with Vulkan here and want to go deeper. I leaned heavily on LLMs and explored as I went, which left the Vulkan code a mess; Vulkan is verbose already, and exploratory coding makes it worse. Next, I plan to build a small Vulkan tool that makes multi-pass shaders easy to set up.
