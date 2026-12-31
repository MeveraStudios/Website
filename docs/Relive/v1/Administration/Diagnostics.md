---
title: Health and recovery
description: Diagnose gaps, low disk space, interrupted writes and missing sessions.
order: 6
---

# Health and recovery

## Start with the recording ID

Run `/relive health` as an administrator. For a saved recording, right-click its entry in `/relive list` to get the ID. Replace `<uuid>` with that ID.

| Command | What to look for |
| --- | --- |
| `/relive verify <uuid>` | Whether the file passes the integrity check |
| `/relive gaps <uuid> 1` | The affected ticks, cause and type of missing data |
| `/relive stats` | Current recording activity and drop counts |

A file can pass verification and still contain gaps. An orange mark on the timeline means some data is missing. Do not treat an absent event in that interval as proof that it never happened.

## Missing or partial recordings

Relive keeps partial replays with player movement, actors or terrain. If none of those
were captured, Relive discards the empty recording and tells the online staff member
who started it. The server log includes the session ID and reason.

Relive reports the first gap in a recording and checks for late losses and outstanding terrain when saving.
Each affected recording counts once. Click a warning to open `/relive health` and see the five most recently
affected recordings since startup. Click a saved entry to inspect its causes and ticks with `/relive gaps <id>`.
Pending chunks were still waiting for a snapshot at stop time. This count is separate from encoded gaps.

Enable `capture.notify-admins` in `config.yml` and restart to receive grouped warnings in game. The shipped configuration leaves these off.

## Low disk space

Relive samples free space about once a second on the recording drive (the local staging drive for MongoDB).
If space falls below the minimum or cannot be checked, Relive pauses new recordings and retries automatically.
Existing recordings continue writing, so leave room for those files and any other server writes. Relive never
deletes files to meet this threshold. Storage alerts also appear in the console. Restart to apply storage changes.

## Restart after a crash

Back up completed `.relive` files. After a crash, leave matching `.relive.part`, `.relive.tracks` and
`.relive.sealing` files together. Relive checks them on startup and marks rebuilt recordings as incomplete.
If recovery fails, keep the files, fix the disk or permissions problem and restart to retry.

Relive normally checkpoints every 200 recorded ticks (about ten seconds at 20 TPS).
Recent changes can be lost, and a recording with no complete group may be unrecoverable.
Keep enough free space for both the unfinished recording and its finished copy while saving.
Checkpoints protect against a stopped server process. They cannot guarantee recovery after
power loss or drive failure.

After restoring files, restart Paper so they appear in searches.

This build writes format 2 recordings. Archive or migrate format 1 files before upgrading if you still need
to play them. Relive leaves those files on disk and cannot open them.

If you still need help, share the build numbers, recording ID and relevant log lines in [Mevera Studios Discord](https://discord.gg/ZwSF6xZFdU). Remove credentials, webhook URLs and private player data first.
