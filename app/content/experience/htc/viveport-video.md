---
title: Viveport Video
summary: Extended Viveport's VR video player, from faster loading and 3D subtitles to subscriptions and a mode that lets you walk inside a 360° video, on four VR platforms.
period: 2018 – 2021
role: Senior Viveport Developer
tags: [Unity (C#), VR]
tldr:
  - "Problem: Viveport Video, HTC's video player for VR headsets, had to run on four headsets with different software, and keep adding features for Viveport's subscribers."
  - "What I did: built faster loading, 3D subtitles, a friend list, sign-in and subscriptions, and a mode that lets you walk inside a 360° video."
  - "Result: my features reached 1,000+ daily users on PC and 100+ on standalone headsets, subscribers or not, and also run in friDay影音 VR. The video list no longer freezes the headset, however many videos you have."
metrics:
  - value: "1,000+"
    label: daily users on PC
  - value: "100+"
    label: daily users on standalone headsets
cover: /images/experience/htc/viveport-video-steam.webp  # its Steam store page
images:  # more screenshots for the card on the HTC page
  - src: /images/experience/htc/viveport-video-02.webp
    alt: A video playing in Viveport Video, with a row of related videos and the player controls below
links:
  website: https://www.viveport.com/apps/4f5f140a-0928-4fcb-8023-93dc212eac17
  video: https://www.youtube.com/watch?v=9SLPjSTgwuU
---

## What it is

Viveport Video is a video player for VR headsets, made by HTC for Viveport, its app store and subscription service for VR. You put on a headset and watch on a huge screen in a virtual room, or stand inside a 360° video. Anyone can play their own videos and videos from Vimeo. Subscribers to Viveport Infinity, Viveport's monthly subscription, can also watch the channels of VR videos from Viveport's partners.

Its audience is people who own a VR headset. Subscribers come for the subscription channels; everyone else watches their own videos and Vimeo.

![Viveport Video's channel list in VR, with a featured channel above a grid of channel tiles](/images/experience/htc/viveport-video-01.webp)
![A video playing in Viveport Video, with a row of related videos and the player controls below](/images/experience/htc/viveport-video-02.webp)

Viveport Video was my main project at HTC. I didn't start it: I took it over from its first developer and kept extending it until 2021.

## A video list that feels instant

The video list froze the app while it loaded: a few seconds, and longer the more videos you had on disk. It also used more memory with every video. I fixed both.

First, the app loads in the background. Threads don't make loading faster by themselves, but they let the app read videos in batches without freezing the screen. The list starts filling in right away, which feels much faster.

Second, it keeps only what you need. The app keeps the last 20 thumbnails in memory and frees the rest, so the list can hold any number of videos.

While scanning for videos, the app also reads each file's information with FFmpeg, a tool that reads video files, to decide how to show it. A video marked as 360° plays on the inside of a sphere around you; if no information is found, it plays on a flat screen. The video itself is played by AVPro Video, a video player plugin for Unity.

::embed{src="https://www.youtube.com/watch?v=4s3eKLDBWts" title="The Viveport Video list loading"}

## Subtitles in 3D

Many videos come with subtitles in a separate file (SRT, a common subtitle format). The app reads the file and shows each line as 3D text floating in front of the viewer, at the right moment in the video.

![An interview video in the Unity editor, with its subtitles shown as 3D text in front of it](/images/experience/htc/viveport-video-subtitles.webp "Subtitles from an SRT file, shown as 3D text")

## A friend list that stays smooth

A long list in VR can get slow, because every row is a piece of 3D UI. For the friend list I used my own Unity plugin, [Ultimate Scroll View](https://github.com/hsinpa/UltimateScrollView): it creates only enough rows to fill the screen and reuses them as you scroll, so a long list stays smooth.

## Signing in and subscribing

Viveport Infinity is a paid subscription, so the app needed sign-in and a way to subscribe. A sign-in screen sounds basic, but it still took us a few weeks. Passwords can't be sent to the server as they are, so the app had to encrypt them first. And the subscription plans, and what each one unlocks, are shared by several HTC products, but there was no official table of prices and privileges: all I had was a wireframe from our UI designer.

![The Viveport Video sign-in panel, next to the benefits of a free trial](/images/experience/htc/viveport-video-account-01.png)
![The Viveport Infinity upgrade panel listing monthly and annual plans](/images/experience/htc/viveport-video-account-02.png)

## Walking inside a 360° video

A 360° video is filmed from one spot, so normally you can only turn your head. On headsets that also track where you are (6-DoF, six degrees of freedom), I built a "6-DoF lite" mode: you can walk around inside the video within a safe circle and step closer to what interests you. You can't walk out of the circle, even if you keep walking in your room. The idea sounds strange, but it works: the video feels 3D.

![Diagram: a free-walking area inside the circle of a 360° video](/images/experience/htc/viveport-video-6dof.png "You can walk freely inside the green area")

The picture itself is still flat, though, and that made me want to try true 3D. While working on Viveport Video, I started [turning 2D video into 3D](/projects/3d-video-from-depth): a small neural network estimates the depth of each frame, and Unity turns it into a 3D mesh.

## One app, four VR platforms

Viveport Video ran on four kinds of headset: Vive and Oculus Rift on PC, and Vive Focus and Oculus Quest on Android. Each one comes with its own SDK (the vendor's software kit), its own native plugins and its own controller buttons, and their plugins clash if they all sit in one Unity project. Two pieces kept it a single codebase.

### Switching platforms in the editor

Unity ignores any folder whose name ends in `~`, so every platform's plugins could sit side by side in a `Plugins~` folder without clashing. Each platform was defined in code, which listed its plugin folders, color settings, compile flags (which turn SDK-specific code on or off), VR loader and scenes. Switching platforms was part of everyday development: before building, one click in a Unity editor tool copied that platform's folders into place and applied its settings.

### One input interface for every controller

Each SDK got a small adapter that maps its own buttons to the same four: trigger, menu, trackpad or thumbstick, and grip. The rest of the app only talks to that shared interface, so the 3D laser pointer works the same on every headset. An adapter for an SDK that isn't in the build compiles to an empty stub, so nothing in the scenes loses its reference. The same compile flags also pick the video player for each platform (AVPro or EasyMovieTexture), behind one shared interface.

```mermaid
flowchart TB
  subgraph build["In the editor, before building"]
    direction LR
    settings["Platform setup<br/>in code, per headset"] --> copy["Copy its plugins<br/>out of Plugins~"]
    settings --> flags["Set compile flags,<br/>VR loader, scenes"]
    copy --> app["Ready to build<br/>for that headset"]
    flags --> app
  end
  subgraph run["Run time"]
    direction LR
    sdk["SteamVR · Wave<br/>· Oculus"] --> adapter["One adapter<br/>per SDK"]
    adapter --> controller["Shared controller<br/>interface"]
    controller --> ui["3D laser-<br/>pointer UI"]
  end
  build -- "compile flags pick the adapter" --> run
```

The plugin-folder trick stayed with me: at my next job, I built on it for UNIVERSE's [one-click platform switch](/experience/viewsonic/universe/platform-switch).
