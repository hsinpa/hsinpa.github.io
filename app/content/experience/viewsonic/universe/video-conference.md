---
title: Video conference in a virtual classroom
summary: Replaced LiveSwitch, a paid video service, with our own WebRTC system, saving over US$27,000 a year.
period: 2021 – 2023
order: 3
role: Senior Unity Developer
tags: [Unity (C#), WebRTC, Janus, Node.js, AWS]
tldr:
  - "Problem: teachers in UNIVERSE share their screen with the whole class. LiveSwitch, the paid service behind it, was expensive and put tight limits on what we could do with the video stream."
  - "What I did: built our own video system with WebRTC, from the servers and load balancer to capturing the screen and single apps in Unity."
  - "Result: saved over US$27,000 a year, as streaming now costs under US$250 a month, and users can switch between camera, screen and app without a visible break."
metrics:
  - value: "US$27k+"
    label: saved per year over LiveSwitch
  - value: "< US$250"
    label: per month to run it ourselves, servers and traffic included
  - value: "700"
    label: users at once on one small t3.medium server
cover: /images/experience/viewsonic/universe/screen-sharing.webp
links:
  video: https://youtu.be/dNHicyFmOr0
---

## What it is

Screen sharing was the most valuable interaction in UNIVERSE, ViewSonic's 3D virtual classroom, because it grabs everyone's attention. Each room has a big screen at the front, and one person at a time streams their camera, their current screen or a single app onto it, for the whole class to watch, like the board in a real classroom.

![A student's avatar watches a shared whiteboard about the planets on the big screen, with classmates seated around the room](/images/experience/viewsonic/universe/classroom-whiteboard.webp "A whiteboard streamed onto the big screen, while the class watches")

## Why we built our own

The first version used LiveSwitch, a paid video service. The connection was stable, but it gave us no direct access to the video image, so it was hard to customize, and it cost more than US$30,000 a year.

WebRTC, the open standard behind most video calls in the browser, is free, so I tried it first on its own. Plain WebRTC only connects one person to another, though, and a classroom needs one person to reach many. I chose Janus, an open-source WebRTC server, because it supports both one-to-many and many-to-many out of the box. It sits in the middle: the sharer sends the video once, and Janus passes it on to everyone else.

```mermaid
flowchart TB
  sharer["Person sharing"] -- "one video" --> janus["Janus video server"]
  janus -- "copy" --> a["Viewer's<br/>big screen"]
  janus -- "copy" --> b["Viewer's<br/>big screen"]
  janus -- "copy" --> c["Viewer's<br/>big screen"]
```

## Servers and load balancer

The system runs on four Amazon EC2 machines: the main video server on a c6a.xlarge, and three small t3.medium machines for a secondary video server, testing, and Coturn.

Coturn is a relay server. WebRTC first tries to connect two computers directly through their routers; when a router blocks that, the video goes through Coturn instead.

Everything runs on port 443, secured with TLS certificates from Let's Encrypt, because [school firewalls often block the rest](/experience/viewsonic/universe/multiplayer).

In front of them is a small load balancer I wrote in Node.js. If the room is already on a server, it returns that server, so a class is never split. Otherwise it picks the server with the most room left, and the weight sends more users to the powerful machine than to the small one:

```ts
const score = (1 - currentUsers / maxCapacity) * weight;
```

```mermaid
flowchart TB
  client["Unity app"] -- "join room" --> lb["Load balancer<br/>(Node.js)"]
  lb --> exists{"Room already<br/>on a server?"}
  exists -- "yes" --> same["Return that server"]
  exists -- "no" --> best["Return the server<br/>with the best score"]
  same --> janus["Janus video server"]
  best --> janus
```
## Cheap because it's a classroom

People share slides, not films. Slides need sharp text but barely move, so I kept the resolution and cut the frame rate to 10–12 frames per second, about a third of a normal video call. Text stays sharp, and the servers have far less to send.

| Quality | Width | Bitrate | Frames per second |
|---|---|---|---|
| SD | 640 px | 600 kbps | 12 |
| HD | 1280 px | 1.5 Mbps | 10 |
| Full HD | 1920 px | 3 Mbps | 10 |

## Switching source without a break

Changing from a camera to an app, or to another quality, doesn't restart the call. UNIVERSE swaps the video inside the open connection (WebRTC's `RTCRtpTransceiver`), so the change feels immediate.

::embed{src="https://www.youtube.com/watch?v=dNHicyFmOr0" title="Switching between video sources while sharing"}

## Capturing the screen and single apps

A user can share their camera, their current screen or a single app. Sharing a single app works only on Windows:

| Source | Windows | macOS |
|---|---|---|
| Camera | Native API | Native API |
| Current screen | [UnityGraphicsCapture](https://github.com/ruccho/UnityGraphicsCapture), open source by ruccho | A native plugin, written by a colleague |
| Single app | [UnityGraphicsCapture](https://github.com/ruccho/UnityGraphicsCapture), open source by ruccho | Not supported |

Screens and apps come in every shape, but the big screen is 16:9. Instead of resizing each frame on the CPU, I wrote a shader that does it on the graphics card, which is much faster: it keeps the original shape, centers the image, and fills the gap with black bars.

```mermaid
flowchart TB
  source["Screen or app"] -- "UnityGraphicsCapture (Windows)<br/>native plugin (macOS)" --> unity["Unity texture"]
  unity -- "shader: fit to 16:9,<br/>black bars" --> frame["Video frame"]
  frame -- "WebRTC" --> janus["Janus video server"]
```

On the viewer's side, each open connection is kept in one list, and when a video arrives, the app draws it on the room's big screen.

The weak point is that UnityGraphicsCapture can't run on a background thread, so capturing slows down weak PCs. Calling the native capture API directly, on its own thread, would be the better solution.

Voice is the other half of the classroom experience, and it has problems of its own: [read about voice chat and echo](/experience/viewsonic/universe/voice-chat).
