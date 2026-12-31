---
title: Create a recording
description: Choose the recording shape, history and arena preparation strategy.
order: 2
---

# Create a recording

Obtain the service as shown in [API setup](./Setup). Start and modify recordings on the server thread.

Coordinates supplied to `Region` are **inclusive chunk coordinates**. Convert block coordinates with `blockX >> 4` and
`blockZ >> 4`. This also handles negative coordinates. The `worldId` is the Bukkit world's UUID, not its name.

| Shape      | Call                                                                        | What follows                                                                                                                     |
|------------|-----------------------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------------|
| Player     | `api.player(playerUuid, options)`                                           | A moving region centered on the player. Nearby players enter and leave as the region shifts. The target must be online at start. |
| Fixed area | `api.area(region, AreaCaptureOptions.builder().build())`                    | A fixed rectangle. Players can enter after start.                                                                                |
| Fight      | `api.area(region, AreaCaptureOptions.builder().fight(ids, radius).build())` | The union of the listed players' moving regions. The listed players must be online in the region's world at start.               |

For fight capture, `region` supplies the world. Its chunk rectangle is not the fight boundary. Keep participant IDs
distinct. The start event reports the initial roster. Fixed area recordings admit players who enter later and include
their IDs in the sealed roster.

```java
var target = api.player(playerId, PlayerCaptureOptions.builder()
        .profile(Profile.NORMAL)
        .radiusChunks(2)
        .maxDuration(Duration.ofMinutes(2))
        .autoStopOnDeath(true)
        .build());
target.start();
UUID id = target.id();

var region = new Region(world.getUID(), -2, -2, 2, 2);
var match = api.area(region, AreaCaptureOptions.builder()
        .profile(Profile.FULL)
        .maxDuration(Duration.ofMinutes(10))
        .build()).start();
```

Creating a handle does not begin capture or consume a recording slot. `start()` does. A handle starts once. `id()` is
unavailable before start. Player recordings stop on quit. Death stops them when `autoStopOnDeath` is true. Zero duration
means manual stop.

Both builders and `/relive record` default to `NORMAL`. The player builder requires an explicit radius. Both profiles
include typed evidence, visual capture and terrain. NORMAL aims to sample supported actors every four ticks and FULL
every tick, subject to capture budgets. Inspect `ReplayMeta.coverage()` and gap records for the data actually captured.
The new file format uses profile ID 1 for NORMAL and 2 for FULL. Format 1 recordings require migration before this build
can read them.

### Background history

When `pre-roll.enabled` is true in Relive's config, NORMAL and FULL player starts can prepend the available rolling
visual history. The defaults are disabled, 30 seconds and a one-chunk radius. The saved history uses the smaller of the
configured radius and the recording's requested radius. The duration timer starts at `start()`. A two-minute recording
can therefore contain up to two minutes plus the available history.

Pre-roll automatically reuses unchanged terrain and matching movement samples from active recordings.
Leaving a recorded area or closing its recording preserves the player's buffered history in the same world.
The configured pre-roll window and radius still apply. No arena registration or extra API call is needed.

The history is volatile and can be shorter after a join, world change or capacity limit. Its visual detail is lower than
the subsequent live recording. Look for the `relive:pre_roll` annotation in the typed timeline to identify the trigger
tick. The public `ReplaySource` still does not expose its visual tracks.

### Prepare a fixed arena early

`prepare()` is useful while a lobby countdown runs. It prepares loaded terrain for fixed NORMAL or FULL areas. Player
and fight handles have nothing to prepare.

```java
var round = api.area(region, AreaCaptureOptions.builder().build());
CompletableFuture<Void> ready = round.prepare();
// Kickoff can happen while preparation is pending.
round.start();
```

The returned future signals readiness on the server thread. Never wait for it on the tick thread. Starting early
transfers completed work and lets live capture finish missing chunks. A failed or cancelled preparation does not prevent
a normal start. Call `cancelPreparation()` before an arena reset that silently edits blocks, or to release an unused
job. Unstarted jobs expire after 1,200 ticks. A completed future does not lock the terrain against subsequent edits.

Set [searchable metadata](./Metadata) before starting. Add [timeline markers](./Timeline) while recording, then [close the session](./Reading).
