---
title: Multiplayer that gets through school firewalls
summary: Designed how everyone in a 3D classroom stays in sync, with avatars updated continuously and everything else sent as events, on Photon servers we hosted ourselves.
period: 2021 – 2023
order: 2
role: Senior Unity Developer
tags: [Unity (C#), Photon PUN2, WebSocket, AWS]
tldr:
  - "Problem: everyone in a virtual classroom has to see each other move and act at once, and we didn't want the whole app to depend on one multiplayer toolkit."
  - "What I did: synced only the avatars through Photon's components, sent everything else as events through one small messaging layer, and hosted the servers ourselves."
  - "Result: features never touch Photon, so it can be replaced, and it works even on school networks that block most ports. The trade-off is a limit of just under 50 people per room."
---

## What it is

In a UNIVERSE classroom, everyone sees the others walk, sit and wave in real time. This page is about how they stay in sync.

We chose Photon PUN2, a ready-made multiplayer toolkit for Unity, because it was quick to set up and well suited to an early proof of concept. I expected that we might outgrow it, so I kept its part small and split what players share into two kinds:

- **What changes all the time:** where an avatar is and how it moves. Photon's own components sync it.
- **What happens once:** a chat message or a raised hand. It is sent as an event.

## Avatars: three components

The avatar is the only object in the scene that uses Photon, through three components:

```mermaid
flowchart BT
  view["<b>PhotonView</b><br/>marks it as synced"] --> avatar["Avatar"]
  transform["<b>Photon Transform</b><br/>position, rotation, scale"] --> avatar
  animator["<b>Photon Animator</b><br/>walking, sitting, emotes"] --> avatar
```

The animation isn't sent as movement. Photon Animator only sends the few values that drive it, such as walking speed, where the avatar looks, whether it sits and which emote it plays. Each player's app then plays the same animation itself.

## Everything else: events

Players never talk to each other directly. An event goes to the game server, which passes it on to the room:

```mermaid
flowchart TB
  server(["Photon game server"])
  server <-- "event" --> a["User A"]
  server <-- "event" --> b["User B"]
  server <-- "event" --> c["User C"]
```

All features share one Photon event that carries JSON, behind a small `SendMessage` function. It can address the whole room, one player or a group:

```cs
public void SendMessage(int id, string p_content = "")
public void SendMessage(int id, string player_id, string p_content)
public void SendMessage(int id, string[] player_array, string p_content)
```

Because an event is a broadcast, the message carries the IDs of the players it is meant for, and everyone else ignores it. A feature only knows `SendMessage`, not Photon, so moving to another multiplayer solution means rewriting this layer, not the features.

I chose events over remote procedure calls (RPCs), PUN2's other way to send messages, because reacting to an event feels more natural to me than calling a function on someone else's computer.

## Joining a room

Photon splits the work between two kinds of server, both on our own EC2 machines:

- **The master server does the pairing.** Every game server registers with it. When someone wants to join a room, it picks a game server and sends back the address. No classroom runs on it.
- **The game servers do the heavy lifting.** They host the rooms and sync the players: every movement and event passes through them. Each one takes up to 500 people, a limit of the small EC2 machine we chose, not of Photon.

So the app talks to the master server first, then connects to the game server it was given:

```mermaid
flowchart TB
  client["Unity app"] -- "1. Ask to join" --> master["Master server"]
  master -- "2. Address of a<br/>free game server" --> client
  client -- "3. Connect" --> a["Game server A"]
  master -. "registered" .- a
  master -. "registered" .- b["Game server B"]
```

## Three tries to get past the firewall

Some schools couldn't connect at first, and neither could our own office: we had to develop a multiplayer app on our phones' mobile internet, because the company network blocked it. It took three tries to fix:

1. **Photon's own servers.** They use ports between 50000 and 60000, which many IT departments block for security.
2. **A VPN in our installer.** The app reached Photon through a VPN that we hosted. It got past the firewall, but it was slow and not very stable.
3. **Our own Photon servers on EC2, on port 443.** Websites use this port, so firewalls leave it open. This is the one we kept.

With UDP or raw TCP, each Photon server needs its own public port. With WebSocket, they can share one: nginx receives every connection on 443 and forwards it to the right server. WebSocket also works in browsers, which kept a web version possible.

```mermaid
flowchart LR
  client["Unity app"] -- "WebSocket,<br/>port 443 only" --> nginx["nginx"]
  subgraph ec2["Our servers"]
    nginx --> master["Master server"]
    nginx --> a["Game server A"]
    nginx --> b["Game server B"]
  end
```

## What I learned

PUN2 was easy to set up, runs on every platform and rarely failed on the client. The server side was harder:

- **Rooms stay small.** With more than about 50 people in one room, movement starts to lag, so we kept rooms under 50.
- **Players can cheat.** The server trusts the position each app sends. This isn't a competitive game, so the worst a hacker can do is teleport around the room, and we accepted that.
- **It's hard to debug.** There is no server dashboard to show what went wrong.
- **It drops easily** on a bad connection.
- **It's deprecated,** so Photon gives it little support.

Its successor, Photon Fusion, couldn't be self-hosted, so it couldn't run on port 443 only, and its cloud was unstable when we tried it. If I started again, I would write our own WebSocket server: more work at first, but cheaper to run and fully under our control.
