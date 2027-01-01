---
title: Permissions and entry rules
description: Separate staff access from personal match history and restrict replay entry.
order: 1
---

# Permissions and entry rules

| Permission              | Grants                                                                                                                                           |
|-------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------|
| `relive.record`         | Start recordings, list arenas, estimate costs and manage your command sessions                                                                   |
| `relive.play`           | Browse, search and play recordings across the catalog, including direct access by UUID                                                           |
| `relive.anticheat.view` | See anticheat markers, automatic recording triggers, check names, counts and source filters. Granted to operators and `relive.admin` by default. |
| `relive.verify`         | Check integrity with `/relive verify <uuid>` and inspect capture losses with `/relive gaps <uuid> [page]`                                        |
| `relive.admin`          | All of the above, plus arena creation, storage health, cross-staff session management, retention and deletion. Operators have this by default.   |

:::note{label="Recorded nametags require a separate permission"}
Grant `relive.nametags.view` only to trusted reviewers. It defaults to off, even for operators and `relive.admin`. A recording can contain the observer's team colors, vanish indicators or other private text. The permission exposes the whole captured label. Keep recording files and backups private. Viewers without permission see usernames.
:::

Relive records styled text, player heads, sprites, translations and keybinds. The viewer's language,
controls and resource packs determine how they appear. Click actions, hover text and insertion data
are stripped. Scoreboard values, selectors and NBT lookups must already be resolved to visible text.

Players watching their own matches can see public highlights without seeing staff markers.
Keep `relive.anticheat.view` for reviewers. This permission controls what appears in the UI.
Use the StrikePractice addon's `/myreplays` for personal match access. Granting `relive.play` opens the entire catalog.

| Additional permission | Access |
| --- | --- |
| `relive.voice.record` | Allow recording of consenting speakers when enabled. Off by default. |
| `relive.voice.listen` | Listen to recorded speech with the client mod. Operators by default. |

## Restrict entry by world

The default blacklist contains `relive_stage` and `ffa`. The rule checks the world the viewer is leaving. For a lobby-only server, set the following in `config.yml` and restart Paper. Replace `lobby` with your world name.

```yaml
viewer-entry:
  worlds:
    mode: WHITELIST
    names: [lobby]
```

Use `BLACKLIST` to block just the listed worlds. A plugin can also [cancel replay entry](../Developer%20API/Events) while a player is busy.

:::warning{label="Chat and command privacy"}
A targeted player recording can include **chat and commands**. Area and fight recordings do not opt participants into chat or command capture. Restrict access to the catalog, recording files and backups.
:::
