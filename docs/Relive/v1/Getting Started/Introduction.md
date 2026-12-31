---
title: Introduction
description: Choose how to record and review gameplay on a Paper server.
order: 1
---

# Introduction

Relive records Minecraft gameplay on Paper. Open a recording in game, fly behind a player and slow down the moment a projectile lands. Two viewers can review the same fight independently without changing the live world.

![A minecart in the live world and in the saved replay](/assets/relive/comparison.gif)

## Start here

- **Server owners** can [install Relive](./Installation) and [record a 30-second test](./First-replay).
- **Staff** can [find a recording](../Playback/Search), [review a hit](../Playback/Controls) or [check missing footage](../Administration/Diagnostics).
- **Practice players** can [watch their own matches](../Integrations/StrikePractice) without access to the staff catalog.
- **Developers** can [connect a minigame](../Developer%20API/Setup), save a match ID and add clickable highlights.

## Choose what to keep

| Goal | Start with |
| --- | --- |
| Follow a player across the map or record a moving fight | [Recording commands](../Recording/Sessions) |
| Reuse the same boundaries for each match | [Named arenas](../Recording/Arenas) |
| See the lead-up to a flag | [Pre-roll](../Recording/Pre-roll) and [anticheat triggers](../Integrations/Anticheat) |
| Review a match from another server | [Shared MongoDB storage](../Administration/Storage) |

Relive reconstructs the scene from recorded events. Your camera, graphics settings and resource packs can differ from the original player's. Check for gaps before drawing conclusions from a replay.
