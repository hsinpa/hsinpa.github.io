---
title: One-click platform switch
summary: A Unity editor tool that cut switching the project between Windows, macOS, iOS and Android from at least 10 minutes of manual setup to one click.
period: 2021 – 2023
order: 6
role: Senior Unity Developer
tags: [Unity (C#)]
tldr:
  - "Problem: UNIVERSE ran on four platforms, and moving the Unity project from one to another took at least 10 minutes of manual setup."
  - "What I did: built an editor tool that swaps in the right plugins and files for the chosen platform, and runs by itself before each build."
  - "Result: one click on Apply Settings, and the project is ready for that platform."
metrics:
  - value: "10+ min → 1 click"
    label: to switch platform
---

## What it is

UNIVERSE ran on Windows, macOS, iOS and Android, and each platform needs its own plugins, files and settings. Setting them by hand was slow, and one forgotten step could mean a broken build. I wanted a single button with no extra steps.

The idea came from a platform switch tool [at HTC](/experience/htc/viveport-video), for VR headsets. I didn't build that one, but I learned from it, and in UNIVERSE I built my own and made it better: the setup moved out of code into the Unity Inspector, and the switch runs by itself before each build.

## Swapping folders

Unity ignores any folder whose name ends in `~`. So the files of every platform wait in one such folder, and only the ones in use are copied into the project.

```text
Assets/
├── DynamicAssets~/                  ignored by Unity
│   ├── StreamingAssets_Universal    files every platform needs
│   ├── StreamingAssets_IOS          files for one platform
│   ├── DynamicPlugin_IOS            plugins for one platform
│   └── DynamicPlugin_Android
├── StreamingAssets/                 filled by the tool
└── DynamicPlugins/                  filled by the tool
```

Each platform has a short list of copies to make, from a source folder to a target folder. Each copy works in one of two ways:

- **Clean copy:** empty the target first, so nothing is left over from the last platform.
- **Add:** keep what is there and copy only the missing files. This is how a platform's own files go on top of the shared ones.

## Settings in the Inspector, not in code

At HTC, the folders to switch were written in code, so changing them meant editing a script. In UNIVERSE, each platform's setup shows in the Unity Inspector, the panel where Unity lists an object's settings. Pick a platform at the top, and the list below shows its copies: target folder, source folder, and whether it is a clean copy. Rows can be added, removed and reordered right there, and one click on Apply Settings runs the list.

![The platform switch settings for iOS in the Unity Inspector: three copy rules, each with a target folder, a source folder and a clean-copy checkbox, and an Apply Settings button](/images/experience/viewsonic/universe/platform-switch.webp "The iOS setup: shared files first, then the iOS files and plugins")

## Before and after the build

A pre-build script makes the switch automatic: when a build starts, Unity applies the switch for that platform by itself. The switch is part of the build, not a step to remember.

Some things can't be solved by swapping files. For those, each platform has its own script that runs right after the build.

```mermaid
flowchart TB
  click["Click<br/>Apply Settings"] --> copy["Copy shared files,<br/>then the platform's own"]
  start["Start a build"] -- "pre-build script" --> copy
  copy --> build["Unity build"]
  build --> post["Platform's<br/>post-build script"]
```
