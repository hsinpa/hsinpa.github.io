---
title: Video data crawler
summary: Turning YouTube videos into searchable summaries of what they teach, by tiling 9 frames into one image for a vision LLM.
period: "2025"
role: Senior Software Engineer
group: others
tags: [Python, OpenCV, Batch API]
cover: /images/experience/viewsonic/generative-ai/video-crawler-grid.webp
links:
  github: https://github.com/hsinpa/youtube-video-summary-script
tldr:
  - "Problem: we recommended teaching material to students, but a YouTube video's title and description rarely say what it actually teaches."
  - "What I did: it was needed in a hurry, so I built it in three days. The tool grabs 9 frames from each video, tiles them into one image and has a vision LLM summarize it, built to handle thousands of videos per run."
  - "Result: I handed it to the colleague who collected our teaching material from all kinds of sources, so videos joined his data next to web pages and PDFs."
---

Our team looked for teaching material that fits each student's needs: web pages, PDFs and videos. Text is easy to index, but a video is not. So I built a tool that looks inside each video and writes down what it teaches.

It runs in three separate steps. The slowest part, the LLM calls, goes out as one batch, so a single run can handle thousands of videos.

```mermaid
flowchart TB
  J[Video list, one JSON file per video] --> E[1. Grab 9 frames, tile them into one image, upload it to S3]
  E --> B[2. Send all image URLs to the OpenAI Batch API]
  B --> R[3. Collect the summaries, write them back into each JSON file]
```

## 1. One image per video

For each video, yt-dlp, a YouTube download tool, finds the stream at 480p or lower without downloading the file. OpenCV then reads 9 frames spread evenly through the video and tiles them into a 3 × 3 grid.

Why 3 × 3? The grid has to fit the whole video into one image that stays readable. A 2 × 2 grid wastes space that could show more of the video, and a 4 × 4 grid loses detail in each frame. 3 × 3 is the balance.

![A 3 × 3 grid of frames from a first-grade lesson on sorting objects by color and shape](/images/experience/viewsonic/generative-ai/video-crawler-grid.webp "9 frames from one video, tiled into the single image the LLM reads.")

The grid is uploaded to S3, so the next step can give the LLM a short URL instead of a large base64 string.

Reading video and writing images keep the CPU busy, and Python threads can't share that work: they all wait on one interpreter lock. So I start one worker process per CPU core, and each takes the next video from a shared queue.

## 2. Thousands of LLM calls in one batch

One vision call can take up to 3 minutes. Sending thousands of them one by one would take far too long, or hit the rate limit before the job was done. So all requests go into one file for OpenAI's Batch API: one line per video, each asking GPT-4o-mini to summarize its grid in English or Traditional Chinese. OpenAI runs the batch on its side and promises to finish within 24 hours.

## 3. Collect the results

The last step checks the batch status. Once the batch is done, it matches each answer to its video and writes the summary into that video's JSON file. In my test runs, a batch finished in about 10 minutes, well within the 24 hours.

Here is the full summary GPT-4o-mini wrote for the grid above:

> 這段教學影片主要介紹物件的初步分類，幫助學生理解如何根據形狀和顏色對物品進行分類。影片首先給出了一些基本的形狀，如圓形、方形和三角形，並引導學生通過顏色（如紅色、綠色、黃色）來進行進一步分類。接著，影片提供了多個範例，讓學生可以練習如何將不同的物體按顏色和形狀進行分組。
>
> 影片中還引入了一些日常生活中的物品，例如衣物，並鼓勵學生思考如何對這些物品進行分類。最後，透過問答的方式激發學生的參與感，讓他們更加主動地思考物品的屬性和分類標準。這樣的教學方法不僅增強了學生的觀察能力，還提升了他們的分類技巧。

**In English:** the video teaches basic sorting of objects by shape and color. It starts with circles, squares and triangles and groups them by color (red, green, yellow), then gives examples for students to practice grouping by color and shape. It moves on to everyday objects such as clothes and asks students how they would sort them, using questions and answers to get them thinking about each object's properties and how to classify it.

## Limits

- **Long videos.** For a video over an hour, 9 frames can't capture everything.
- **No audio.** Only the picture is read, never the soundtrack.
- **Frames without text.** If the frames hold no text, the summary is unlikely to be useful.

Still, the tool is good enough for educational videos, which are mostly slides. Turned into text embeddings, the summaries let a search find videos by what they teach, matched to each student's needs.
