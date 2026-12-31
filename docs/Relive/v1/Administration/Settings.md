---
title: Configuration
description: Find the right file and apply changes without unnecessary restarts.
order: 2
---

# Configuration

Relive generates its files under `plugins/Relive/`. Keep existing keys when applying examples. Merge settings under the matching parent instead of adding a second copy.

| File or change | Apply with |
| --- | --- |
| [Hotbar](./Hotbar), [messages](./Messages), [Discord](../Integrations/Discord) or server display name | `/relive reload` |
| [Retention periods](./Storage) | `/relive retention reload` |
| [Arenas](../Recording/Arenas) saved in game | Available after saving |
| Other `config.yml` settings, including storage, pre-roll and integrations | Restart Paper |
| [StrikePractice addon](../Integrations/StrikePractice) | `/relivestrike reload` |

## Common settings

| Setting                             | Default    | Meaning                                                                                                       |
|-------------------------------------|------------|---------------------------------------------------------------------------------------------------------------|
| `language`                          | `en_US`    | Message file in `plugins/Relive/languages/`, without `.yml`.                                                  |
| `capture.max-concurrent-recordings` | `-1`       | No configured cap. Use a positive number to limit simultaneous recordings, including those still being saved. |
| `capture.default-radius-chunks`     | `8`        | Radius for player commands that omit it and for each participant in a moving fight                            |
| `storage.type`                      | `LOCAL`    | Use `LOCAL` for one server or `MONGODB` to share replays across servers.                                      |
| `storage.minimum-free-mib`          | `1024`     | Pause new recordings below this much free space in MiB. Set to `0` to disable the space check.                |
| `capture.notify-admins`             | `false`     | Group degraded recording warnings for `relive.admin` players, at most once per minute.                        |
| `storage.notify-admins`             | `true`     | Notify players with `relive.admin` about storage interruptions and recovery.                                  |
| `storage.local.path`                | `sessions` | Directory under `plugins/Relive/`. Changing it does not move existing files.                                  |
| `retention-days`                    | By group   | Age at which NORMAL, FULL and ANTICHEAT recordings become eligible for cleanup.                               |

Relive generates `server.id` and `server.name` on first startup. When copying a configuration to another
server, remove the `server.id` line so the new server gets a unique ID. Set `server.name` to the name
staff should see in Discord. MongoDB uses its own `storage.mongodb.server` setting.

## Choosing a radius

Run `/relive cost 2` to estimate the work for a radius of two chunks. Increasing the radius from two to eight expands a square from 25 to 289 chunks. Choose the smallest area that covers the action. Check [health and gaps](./Diagnostics) under realistic load.
