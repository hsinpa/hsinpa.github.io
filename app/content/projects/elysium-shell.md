---
title: "Elysium Shell: Next - Mecha"
summary: A web-based 3D viewer for a collection of 788 mecha NFTs. Visitors could rotate a mecha, play its animations and take screenshots, directly on its OpenSea page.
section: outsourcing
date: 2022
category: Web / 3D
tags: [Babylon.js, TypeScript]
cover: /images/projects/elysium-shell-opensea.webp
links:
  demo: https://hsinpa.github.io/ElysiumShellGen2Webgl/
  github: https://github.com/hsinpa/ElysiumShellGen2Webgl
---

## How it started

In 2022, I was very curious about NFTs and cryptocurrency. I found the Elysium Shell team on Discord, told them I knew WebGL well, and asked to join.

The team was making [Elysium Shell: Next - Mecha](https://opensea.io/collection/esnx-mecha), a collection of 788 mechas on OpenSea, an NFT marketplace. They created the 3D models. I built the web viewer where people could see them move.

Each mecha is a combination of a head, a body, arms, legs and equipment, all in different styles, and most with their own colors and stickers. Another team member assembled the parts in Unity, and my viewer had to work with whatever combination came out.

## The viewer

::embed{src="https://hsinpa.github.io/ElysiumShellGen2Webgl/" title="Elysium Shell viewer: rotate a mecha and play its animations" desktop="true"}

![A white mecha with a cat-shaped head and black wings, on an orange background with a menu on the left](/images/projects/elysium-shell.webp "The viewer, with its menu on the left")

Drag to rotate the mecha and scroll to zoom. From the menu, you can play 20 animations, add a picture frame and take a screenshot. Click the mecha, and it answers with a random emoji.

On OpenSea, the viewer was part of every mecha's own page, so visitors could play with the 3D model without leaving the marketplace. [Mine is #495](https://opensea.io/item/ethereum/0xfa37cfae8458a692511cd7ffcd9ac18a69af4274/495). The viewer no longer loads there, so the demo above is a static version I made later, with one mecha.

Three parts took most of my time: the animations, the loading screen and the lighting.

## Animation

![A brown mecha with a sword on its back and one arm raised, on a blue background with a star](/images/projects/elysium-shell-kung-fu.webp "Kung fu")
![A mecha with a pale helmet and two spears, one arm stretched out, on a purple background with a skull](/images/projects/elysium-shell-flying-kick.webp "Flying kick")
![A green mecha with metal wings, crouching with both arms spread, on an orange background](/images/projects/elysium-shell-spell-cast.webp "Spell cast")

The mechas are built from different parts, yet every mecha can play every animation, with no separate version for each one. The three above look nothing alike, and even their backgrounds differ by species, but underneath they share one skeleton with the same bone names.

That shared skeleton is what makes it work. Each animation is a separate file, downloaded only when a visitor picks it, and the viewer connects every recorded movement to the bone with the same name:

```mermaid
flowchart TB
  anim["Animation file<br/>movement per bone"] --> match{"Same bone name<br/>in the mecha?"}
  mecha["Mecha<br/>skeleton"] --> match
  match -->|Yes| play["Move that bone"]
  match -->|No| skip["Skip it"]
```

Switching animations is smooth too: the mecha blends from one pose into the next instead of jumping.

## Loading screen

Each mecha is a file of about 25 MB, so visitors have to wait for it. Instead of a standard progress bar, I used the project's own logo, which fills with color as the mecha downloads.

![The ESNX logo in gray, with the text Fetching data](/images/projects/elysium-shell-loading-1.webp "Waiting for the model")
![The bottom part of the logo filled with purple, with the text Loading 40%](/images/projects/elysium-shell-loading-2.webp "40%")
![Most of the logo filled with purple, with the text Loading 80%](/images/projects/elysium-shell-loading-3.webp "80%")

The logo is an SVG drawn twice: a gray one, with a purple one on top. A mask hides the purple logo and uncovers it from the bottom up as the download progresses.

## Fade-in effect

I wanted the 3D model to fade in with a glowing effect once it had loaded. My first attempt was a custom shader that reveals the mecha piece by piece, following a noise pattern, with a blue edge around each piece:

![Small scattered pieces of the mecha on an orange background](/images/projects/elysium-shell-dissolve-1.webp "35%")
![About half of the mecha visible in small pieces with blue edges](/images/projects/elysium-shell-dissolve-2.webp "50%")
![Most of the mecha visible, with holes outlined in blue](/images/projects/elysium-shell-dissolve-3.webp "65%")

It did not look good. The shader worked on the final 2D image, not on the 3D model, so the pattern looked flat and the edges did not glow.

To work on the model itself, the effect had to be part of the mecha's realistic (PBR) material. In Babylon.js, the 3D engine behind the viewer, that meant using the node editor, where shaders are built by connecting visual blocks. I could not get it working there, so the viewer launched without it.

## Lighting

I was new to Babylon.js, so I started with its default lighting. It offers three main controls: the light's strength, its angle, and an HDR image, a 360° photo that lights the mecha from all sides.

Near the deadline, I refined the look with the team's 3D artist. Babylon.js has no official scene editor, so I adjusted the values in code while the artist reviewed each result.

During those iterations, I discovered Babylon.js's advanced lighting system, similar to Unity's URP. It would have given us more control, but it was too late to switch.

## What I learned

**Explore the engine's lighting options early.** I found the better one only when there was no time left to use it.

**Be careful with decentralized storage.** About two years after the launch, the 3D viewer on OpenSea stopped working. The models were stored on IPFS, a decentralized file network, but the viewer reached them through a link from a paid service. When the subscription ended, the link was gone. The NFTs are still on OpenSea, without their 3D models.

Since then, I don't trust decentralized storage. In my experience, it is much less stable than a centralized service such as Amazon S3.
