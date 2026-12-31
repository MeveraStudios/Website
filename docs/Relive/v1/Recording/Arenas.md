---
title: Named arenas
description: Define reusable regions in game or in arenas.yml.
order: 2
---

# Named arenas

Stand in the arena's world with `relive.admin` and choose one of these commands. Both save to
`plugins/Relive/arenas.yml`
and make the name available immediately after the save succeeds.

| Command                                  | Region                                                                       |
|------------------------------------------|------------------------------------------------------------------------------|
| `/relive arenas add courtyard 2`         | A 5×5 square centered on your current chunk. The radius can be 0 to 31 chunks.  |
| `/relive arenas cuboid bridge -3 -1 4 1` | A rectangle between two chunk corners, in X Z X Z order. Both corners count. |

Run `/relive arenas` to browse saved regions or `/relive record area courtyard 120` to start recording. Names are
case-insensitive. Adding an existing name never replaces it.

Define regions in `arenas.yml` and restart Paper after manual edits.

For example, this region covers 25 chunks or 80×80 blocks. To convert a block coordinate to a chunk coordinate, divide
by 16 and round down, including for negative values.

```yaml
arenas:
  courtyard:
    world: world
    min-chunk-x: -2
    min-chunk-z: -2
    max-chunk-x: 2
    max-chunk-z: 2
```

The world must be loaded when recording starts. Each arena can contain up to 4,096 chunks.

Start the recording with `/relive record area courtyard 120`. Use [StrikePractice](../Integrations/StrikePractice) for automatic match boundaries.
