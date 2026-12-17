---
title: "Firmware OTA: scheduled releases for millions of devices"
summary: The backend that decides which device gets a firmware update, when and where, rebuilt in NestJS with release rules by date and region and about 25% cheaper downloads.
period: 2026
order: 1
role: Senior Software Engineer
tags: [NestJS, PostgreSQL, AWS]
# Curated from Notion: the database tables, module names and tester/admin permissions are left out on purpose.
tldr:
  - "Problem: the backend we inherited was plain JavaScript on Node.js, with no framework. It took 1–2 seconds to answer, and could crash when many devices checked for updates at once."
  - "What I did: worked on its rewrite in NestJS, focusing on the release rules that decide who gets a file. To ease the load on the server, I cached the rules and spread the devices' calls over 2 minutes."
  - "Result: the API now answers almost instantly, product managers can plan releases by date, country and region, and firmware delivery costs about 25% less."
---

## What it is

ViewSonic's large classroom touch screens, the Interactive Flat-Panel Displays (IFPs), get their firmware over the internet, or "over the air" (OTA). Two groups use this backend:

- **Product managers** upload a firmware file on an internal website, choose the hardware it fits, and decide when and where it is released.
- **IFPs**, millions of them, ask whether there is an update for them. If there is, they get a download link.

## How an update is chosen

Each time an IFP asks, the backend answers two separate questions:

1. **Does this file fit the device?** The update service compares the hardware and firmware versions, and picks the files that could be installed.
2. **Is the file available in the device's country yet?** Product managers release a file country by country, each from a set date. The release rules check the device's location and the current time, and answer yes or no.

```mermaid
flowchart TB
  D["IFP asks for an update"] --> O["<b>Update service</b><br/>Which files fit this device?"]
  O --> R["<b>Release rules</b><br/>Available in its<br/>country yet?"]
  R -- "Yes" --> L["Download link"]
  R -- "No" --> N["Not offered"]
```

Keeping them apart means the release rules know nothing about versions or hardware. They were the part I focused on most.

## Release rules: when and where

A new firmware file doesn't have to go to the whole world at once. Product managers control its release with rules, and each rule sets two things:

- **When: the schedule.** The date the rule starts.
- **Where: the region filter.** The countries that can get the file, or only some regions of a country, such as California in the US.

### An example

Say a file should go to Japan first, and to the US five days later. The product manager sets up both steps in advance, as two rules:

| Rule | When | Where |
|---|---|---|
| Rule 1 | From Oct 15 | Japan |
| Rule 2 | From Oct 20 | Japan, United States |

The release then runs by itself:

```mermaid
flowchart TB
  A["<b>Before Oct 15</b><br/>Nobody"] -- "Rule 1 starts" --> B["<b>Oct 15 – 19</b><br/>Japan"]
  B -- "Rule 2 starts" --> C["<b>From Oct 20</b><br/>Japan and the US"]
```

Only one rule is active at a time: the latest one that has started. Rule 1 stays active until Rule 2 takes over, so adding Rule 2 early changes nothing for Japan. Rule 2 lists Japan again because it replaces Rule 1 completely; without Japan in it, Japan would lose the file on Oct 20.

### Checking a device

When an IFP asks for an update, the backend checks the two parts in order:

1. **When:** find the active rule for today. If no rule has started yet, the answer is no.
2. **Where:** look for the device's country or region in that rule. If it is listed, the IFP can get the file.

### A safe start

A new file starts in a test phase, with a default rule based on its type: Taiwan firmware targets Taiwan, and global firmware targets a set list of other countries. Changes to a file that is already released or under review are limited to administrators. In the review process, a rule that has already started can't be changed.

## Spreading the server load

IFPs check for updates on a schedule, so a huge number of them called the API at the same moment. Each check also read the release rules from PostgreSQL. A big enough wave could overload the server, or even crash it and force a restart.

I fixed it from both sides: fewer devices calling at once, and less work for each call.

### On the device: spread the calls out

In the IFP's firmware app, which makes the call, I added a random delay of up to 2 minutes on top of the schedule. If the check is set for 10:00, each device now calls at its own moment between 10:00 and 10:02, so one sharp spike is spread over 2 minutes.

Nobody notices a firmware check that runs 2 minutes late, but it gives the server room to breathe.

### On the server: keep the rules in memory

The rules belong to files, not devices, so millions of IFPs share the rules of a few thousand files. That is little enough to keep in memory, and since the backend runs on one main server, it needs no separate cache service. I used `lru-cache`, a small Node.js library:

- **First check of a file:** load its rules from the database and keep them for up to seven days.
- **Every check after that:** answer from memory.
- **When someone edits a rule:** drop that file from the cache, so the next check reads the new version.

In the old backend, a response usually took 1–2 seconds. In the new one, it is nearly instant.

## Cheaper downloads

One of our first improvements was also one of the simplest. The firmware files sit in Amazon S3, and the download links used S3 Transfer Acceleration, a paid option that speeds up long-distance transfers. We switched the links to CloudFront, Amazon's content delivery network, with the same S3 storage behind it. Delivery cost fell by about 25%.

## Moving to NestJS

The old backend was plain JavaScript on Node.js, with no framework to give it structure and no types. Releases by date and region could have been added to it, but the request was a good opportunity to move to NestJS, a TypeScript framework for Node.js servers, and build them there. We kept the scope small:

- **Rebuilt:** firmware delivery and the backend logic.
- **Left mostly as it was:** the website product managers use, written in Angular 9.
- **Had to change:** release approvals, which relied on issues in Azure's Git service while the company was moving its repositories to GitHub.
