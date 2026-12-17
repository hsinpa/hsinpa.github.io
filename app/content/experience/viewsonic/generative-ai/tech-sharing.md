---
title: Tech sharing
summary: Three talks I gave to the AI team, and what I learned while preparing them. OpenAI Whisper, how an LLM reads text, and 3D Gaussian splatting.
period: Jan 2024 – Oct 2025
role: Senior Software Engineer
group: tech-sharing
tags: [PyTorch, Transformer, 3D Gaussian splatting]
cover: /images/experience/viewsonic/generative-ai/sharing-gaussian-splatting-desk.webp
# One page for all three talks (the User's call, Dec 2026), one `::part` per talk, oldest first.
# The talks were open to the whole department and required for the AI team (on the team page).
# A write-up that shares a method: the TL;DR lists takeaways, not Problem / What I did / Result (PAGE_DESIGN.md §3).
# Each part tells why I gave the talk, how I learned the topic and what I showed, not how the topic works:
# the internet already explains Whisper and the rest (the User's call, Dec 2026).
tldr:
  - "Whisper was my first task on the AI team: I read OpenAI's code to learn what each deep-learning term actually does."
  - "To show colleagues what an LLM really sees, I built a byte-pair encoding tokenizer from scratch and ran it live."
  - "For Gaussian splatting, I broke the core algorithm into small steps and showed it on a video of my own desk."
---

::part{title="OpenAI Whisper" lead="January 2024. My first task on the AI team, and my way into its vocabulary."}

When I joined the AI team, many deep-learning terms were still new to me. So I went to the source: I read through OpenAI's Whisper code to see what each step does, and the talk shared what I found there.

The idea I liked most is how the audio goes in. A Fourier transform over a whole recording tells you which frequencies are in it, but not when they happen. A short-time Fourier transform works on short windows one after another, so the model keeps the time as well.

![Whisper's architecture: training examples for transcription, translation and no speech on the left; on the right a log-Mel spectrogram goes through two 1D convolutions into the Transformer encoder, and the decoder reads it through cross-attention to predict text tokens](/images/experience/viewsonic/generative-ai/sharing-whisper.webp "Whisper, from the spectrogram to text.")

I didn't build the model myself. For the demo I ran OpenAI's released model on a MacBook with an M2 chip: it kept up with my speech in real time, although it got many of my words wrong.

[Slides](https://docs.google.com/presentation/d/1zz43rU3e6EVXZXprsz-RTtv0VaosXWUzhROvPiz5jRk/edit?usp=sharing)

::part{title="Transformer: from text to embeddings" lead="April 2024. The first of three planned talks on how an LLM works, from the bottom up."}

As a member of an AI team, I wanted to know how an LLM works from scratch. I worked through the book [Build a Large Language Model (From Scratch)](https://www.manning.com/books/build-a-large-language-model-from-scratch) and learned tokenizers in depth from Andrej Karpathy's [video on building the GPT tokenizer](https://www.youtube.com/watch?v=zduSFxRajkE).

That was far too much for one talk, so I split it into three: tokens and embeddings, the model itself, and inference. I only gave the first; I never got the chance to present the other two.

This one went to the very bottom. I built a tokenizer with byte-pair encoding from scratch and ran each step live from a [Colab notebook](https://colab.research.google.com/drive/1FXd6MA35S_BOuupkzmbvrayh3Qrt_uJ4?usp=drive_link): how a string first becomes UTF-8 bytes and why UTF-8 is the choice, how the bytes merge into tokens, and the array of embeddings that finally enters the model.

![Diagram: user input goes to a tokenizer, then to token and position embeddings, which are added and sent to the Transformer pipeline](/images/experience/viewsonic/generative-ai/sharing-transformer.webp "The goal of the talk: everything before the Transformer itself.")

I hope the listeners now talk to an LLM knowing what the model actually sees.

[Slides](https://docs.google.com/presentation/d/1hIXc7Y0DGx9ilC2T6_TVF-cslbS6YFiI3zN2RMLnr-U/edit?usp=sharing) · [Colab notebook](https://colab.research.google.com/drive/1FXd6MA35S_BOuupkzmbvrayh3Qrt_uJ4?usp=drive_link)

::part{title="3D Gaussian splatting" lead="October 2025. The core algorithm in small steps, shown on a scan of my own desk."}

In 2025, sharing talks became part of the team's OKRs, and a colleague asked me to give one about AI. I was looking into 3D Gaussian splatting at the time, so that became the topic.

I worked to understand the core algorithm, then presented it in small steps, each one easier to follow than the paper. The talk still turned out quite technical. The slide I like best describes a single Gaussian: a position, a rotation and a scale, which any 3D programmer already knows, plus an opacity and its color.

![Slide: properties of a single Gaussian. Position as a Vector3, rotation as a quaternion of 4 floats, scale as a Vector3, color as spherical harmonics in 48 floats, and opacity as 1 float, next to a drawing of 3D Gaussians as colored ellipsoids](/images/experience/viewsonic/generative-ai/sharing-gaussian-splatting-properties.webp "One Gaussian, described in terms a 3D programmer already knows.")

For the real demo, I recorded my working desk on video and turned it into a Gaussian splatting scene with an existing tool.

![A Gaussian splatting render of my desk at the office: a PC tower, two monitors, a keyboard, a laptop and papers](/images/experience/viewsonic/generative-ai/sharing-gaussian-splatting-desk.webp "My desk, rebuilt from a video as Gaussian splats.")

[Slides](https://docs.google.com/presentation/d/1z1G0VkJrUp1VWlLZxcPdMR_tnEAzRdQ3HtrBT0t7QNI/edit?usp=sharing)
