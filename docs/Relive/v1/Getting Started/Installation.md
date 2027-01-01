---
title: Installation
description: Install the Paper plugin and choose optional integrations.
order: 2
---

# Installation

## Server requirements

| Paper version | Java runtime |
| --- | --- |
| 1.21.11 | 21 or 25 |
| 26.1.2, 26.2, 26.3 | 25 |

Use the same Relive jar for every version in the table. Completed recordings can move to a newer supported server. Keep backups before upgrading. Playback on an older server than the one that made the recording is unsupported.

## Install the plugin

1. Stop Paper. Reserve the world name `relive_stage` for Relive. Use a different name for any existing playable world.
2. Put `Relive-1.0.jar` in `plugins/` and start Paper. Relive creates its viewing world and files under `plugins/Relive/`.
3. As an operator, run `/relive health`. Check that storage accepts recordings. The default free space threshold is 1,024 MiB.
4. [Record your first replay](./First-replay), then assign [staff permissions](../Administration/Permissions).

Local recording and playback require no extra plugins, database server or client mods. Each viewer gets a private scene on the same Paper server.

## Optional integrations

| Feature | What to install or configure |
| --- | --- |
| [Automatic recordings](../Integrations/Anticheat) | GrimAC, Intave, Vulcan, FairPlay or Polar. Choose the checks that trigger a recording. |
| [Discord notifications](../Integrations/Discord) | A webhook for a private staff channel |
| [Proximity voice](../Integrations/Voice) | Simple Voice Chat on Paper and the matching mod for speakers and listeners |
| [Match history](../Integrations/StrikePractice) | StrikePractice and the separate ReliveStrikePractice addon |
| [Cross-server playback](../Administration/Storage) | A shared MongoDB database |

Test the installed build with your own plugins on a staging server before granting staff access.
