---
title: "Logger system: a flexible logging platform on AWS"
summary: A shared platform where each feature on a classroom touch screen can send logs in its own structure, all searchable with SQL. Its main use is finding out why a device update failed.
period: 2026
order: 2
role: Senior Software Engineer
tags: [Terraform, AWS]
# Curated from Notion: some access settings and the exact device identifiers are left out on purpose.
# The User built the AWS side only; the code on the device belongs to the Android team.
tldr:
  - "Problem: the devices had no way to report what happened on them. When something failed, such as an update, a developer had to go to the device and read its log in person."
  - "What I did: designed a shared platform that accepts logs of any structure, built its AWS side with Terraform, and wrote Kotlin sample code for the Android developer to follow."
  - "Result: it runs in production with two kinds of logs. Device updates are the main one, and the first-time setup of a new device uses it too."
---

## What it is

The logger system collects logs from ViewSonic's large classroom touch screens, the Interactive Flat-Panel Displays (IFPs), and lets developers search them from their desks. It isn't tied to one feature: each kind of log can carry its own data, and a new kind needs no change to the pipeline.

Two features on the IFP use it today:

- **Device updates,** the main use and the reason we started. IFPs update themselves automatically, and when an update fails, we need the exact reason to fix it.
- **First-time setup,** the steps a new IFP goes through when it is turned on for the first time.

## Why not Amplitude

Amplitude, a ready-made analytics service, was the other option, and ViewSonic already used it for ClassSwift, its classroom app. That also showed us the problem: Amplitude charges by the number of events, with a monthly quota, and ClassSwift often used up its quota soon after it was renewed.

A logging platform shared by several teams would make that worse, because one busy feature could leave no room for the others. We only needed to collect logs and search them when something went wrong, and building that on AWS gave us direct control over what we pay to receive, store and query them.

## How a log travels

```mermaid
flowchart TB
  C["<b>Cognito</b><br/>Temporary credentials"] --> D["IFP"]
  D -- "Sends a log" --> F["<b>Firehose</b><br/>Receives logs"]
  F --> S["<b>S3</b><br/>Stores them by day"]
  S --> A["<b>Athena</b><br/>Searches with SQL"]
  A --> T["Developer"]
  G["<b>Glue</b><br/>Table definition"] -.-> F
  G -.-> A
```

The platform is serverless: there is no server of our own to run. Each step is a managed AWS service, and Terraform describes all of them as code:

- **Cognito** gives the device temporary credentials, so no access key is stored on it. Permissions control which stream it can send to.
- **Firehose** receives the logs and writes them to S3 as Parquet, a file format that stores data by column, so a query reads only the columns it needs.
- **Glue** holds the table definition that Firehose and Athena share.
- **Athena** runs SQL directly on the files in S3, so there is no database to keep running.

Reading the logs is a separate permission: it takes a company AWS account, and our team has to grant access.

## One table for every kind of log

This is what lets the pipeline take any kind of log. An update and a first-time setup have different things to report, but they don't need a table each. Every log shares the same few columns, and only the last one changes shape:

| Column | What it holds |
|---|---|
| `timestamp` | When the event happened on the device |
| `app_version`, `firmware_version`, `model_name` | What the device was running |
| Device ID | Which device sent it |
| `instance_id` | The session the log belongs to |
| `feature` | A tag for the service that sent the log, such as `app_update` |
| `payload` | The details of that feature, as JSON text |

To add a new kind of log, a team picks a new `feature` tag and puts whatever it needs in `payload`. The table stays the same.

### Example: a device update

Two columns do most of the work here:

- **`instance_id` ties one update together.** An update has two stages, downloading the file and installing it. Both carry the same session ID, so we can follow one attempt from start to end.
- **`payload` carries the error code.** A failure is split into several error states, so the code says what went wrong, not just that something did.

## Storing logs by day

Athena finds logs faster when it can skip files, so they are stored in folders by date. I tried folders by hour and by day, and ran queries on both:

- **By hour:** fast, but only when the query also says which hours to look in. Without them, it was much slower than daily folders.
- **By day:** fast with just a date.

When we look into a failure, it is hard to pin down the hour it happened, so I chose daily folders.

A search for one day's updates opens only that day's folder:

```sql
SELECT timestamp, model_name, instance_id, payload
FROM device_logs
WHERE year = '2026' AND month = '03' AND day = '15'
  AND feature = 'app_update'
```

The date comes from the server, when Firehose receives the log, not from the device. With many devices sending logs, the server is the one clock that is consistent for all of them.

## Working with the Android team

My part ended at the AWS side. To connect the device, I wrote sample code in Kotlin that an Android developer could follow. Their first version sends one log at a time; the team's plan is to send them in batches.
