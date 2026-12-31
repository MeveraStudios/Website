---
title: Recording commands
description: Follow players, capture a moving fight or record a fixed region.
order: 1
---

# Recording commands

Durations are in seconds and default to 60. Commands use `NORMAL` unless you specify a profile.

| Capture            | Example                              | Coverage                                                                                       |
|--------------------|--------------------------------------|------------------------------------------------------------------------------------------------|
| One player         | `/relive record player Alex 120 2`   | A radius of two chunks follows Alex. The recording ends on death or disconnect.                |
| A nearby area      | `/relive record area 2 90`           | A fixed 5×5 square around the chunk where you started.                                         |
| A named arena      | `/relive record area courtyard 120`  | The [configured rectangle](./Arenas), including players who enter after recording begins. |
| A custom rectangle | `/relive record cuboid -2 -2 2 2 90` | Both corners are included. Coordinates are chunk X and Z pairs.                                |
| A moving fight     | `/relive record fight Alex Sam 120`  | One recording follows the combined areas around both players.                                  |

A chunk is 16×16 blocks. Radius `0` covers one chunk, `1` covers nine and `8` covers 289. Use `/relive cost 2` to
estimate the work for a radius of two before starting.

## Choose a profile

Both profiles capture terrain, block changes, players, combat animations and effects. Choose a profile
with the `-profile` flag, for example `/relive record area courtyard 120 -profile FULL`.

| Profile              | Mobs, vehicles and dropped items                         | Default retention |
|----------------------|----------------------------------------------------------|------------------:|
| **NORMAL** (default) | Sampled every four ticks, with smoothing between samples |           30 days |
| **FULL**             | Sampled up to every tick when load allows                |            7 days |

Player movement is event-driven in both profiles. NORMAL labels estimated motion and skips smoothing
across gaps or incomplete captures.

## Manage active recordings

Run `/relive active` to see recordings you started. Click **Stop** next to a session to fill in `/relive stop <uuid>`,
then submit it. Staff ownership follows the account across reconnects. Timers continue while the owner is offline.

:::warning{label="Stopping multiple recordings"}
During playback, `/relive stop` exits the replay or retries a pending return. Otherwise it stops **all command recordings you started**, including when run from the console. Use a session UUID to stop just one.
:::

Administrators can list everyone's command recordings with `/relive active all` and stop a specific session by UUID.
Plugins manage their own recordings through the API.

For reusable regions, [save a named arena](./Arenas). To include the lead-up to player recordings, [enable pre-roll](./Pre-roll).
