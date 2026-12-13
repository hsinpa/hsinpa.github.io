---
title: Voice chat and the echo problem
summary: What I learned from taking over and rebuilding voice chat in a virtual classroom, why audio is harder than video, and the echo problem I only partly solved.
period: 2021 – 2023
order: 4
role: Senior Unity Developer
tags: [Unity (C#), WebRTC, Janus]
tldr:
  - "Problem: in a virtual classroom anyone can speak at any time, and the voice chat I took over dropped out at random and echoed."
  - "What I did: rebuilt most of the voice connection system, added reconnection, and added a plugin's echo canceller."
  - "Result: dropped voices usually came back on their own, and the echo eased but never went away. Echo is the one task I left undone in UNIVERSE."
---

## What it is

In a UNIVERSE classroom, people talk to each other with their own voice. Like our [video conference](/experience/viewsonic/universe/video-conference), the voice chat runs on WebRTC, the open standard for calls, and a Janus server. A colleague handed it over to me, and I ended up rebuilding most of it. Echo was only one of the problems that came with it.

## Why audio is harder than video

Audio needs far less bandwidth and computing power than video, so it sounds like the easy part. Two things make it harder:

- **Choppy sound is hard to bear.** People put up with a video that lags, but a voice that arrives in pieces just sounds broken.
- **Anyone can speak.** Only one person shares video at a time, but anyone can speak at any moment.

Each person sends their voice once and receives a stream from everyone else. In a room of N people, that is N streams per person and about N² for the whole room. Past about 50 people, it becomes a serious performance problem.

## The echo problem

When a device plays the class through its speakers, its own microphone picks those voices up and sends them back, so everyone else hears themselves a moment later. With earphones, or with the speakers muted, there is no echo. But we can't make everyone wear earphones, so the app has to remove the echo itself. This is called acoustic echo cancellation (AEC).

Our WebRTC voice chat in Unity didn't do this on its own. I added [Dissonance Voice Chat](https://assetstore.unity.com/packages/tools/audio/dissonance-voice-chat-70078), a Unity voice chat plugin, and used only its echo canceller, not the rest of the plugin. It eased the echo, but people still heard it.

## Dropped connections

Voices also cut out at random, when a connection dropped. I added reconnection: the app notices when a connection drops and usually reconnects on its own, so people get their audio back without leaving the class.

## A lighter way I considered

To take the load off each device, one idea is to skip WebRTC: send the compressed audio over a WebSocket, a plain two-way connection, to our own server, and let the server pass it on to everyone else.

```mermaid
flowchart LR
  a["Speaker"] -- "compressed audio" --> server["WebSocket<br/>server"]
  server --> b["Listener"]
  server --> c["Listener"]
  server --> d["Listener"]
```

I never built it, and I'm not sure it would be better. The server still has to send every voice to every listener, so the heavy load may only move from the devices to the server.
