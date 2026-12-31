---
title: Close and read recordings
description: Handle sealing, discarded sessions, integrity and replay data.
order: 6
---

# Close and read recordings

`close()` requests an asynchronous seal. Repeated calls return the same outcome. Automatic stops also move the handle
toward `DRAINING` and `CLOSED`. A failure completes the future exceptionally. Do not wait for it on the server thread.

If no player movement, actor or terrain reached the writer, Relive discards the recording.
The close future completes exceptionally with `RecordingDiscardedException` and
`ReliveSessionEndEvent.discarded()` returns true. Skip replay links and rewards that require
a saved file. Markers, voice and custom tracks alone cannot provide a replay scene.
Playable recordings with missing chunks or gaps still return their session ID.

```java
match.close().thenAcceptAsync(id -> {
    try (ReplaySource source = api.open(id, OpenMode.VERIFY)) {
        getLogger().info("Verified " + source.durationTicks() + " ticks");
    }
}, myBoundedWorker).exceptionally(error -> {
    getLogger().log(Level.SEVERE, "Recording failed", error);
    return null;
});
```

`api.session(id)` and `api.open(id, mode)` require a worker thread. `api.query(filter, offset, limit)` accepts calls
from any thread and returns a future. Use a bounded worker for continuations that read files. A non-async future
continuation can run on the thread that completes it. Schedule Bukkit work back to the main thread.

```java
api.query(new SessionFilter("Alex", LocalDate.parse("2026-12-01"),
        LocalDate.parse("2026-12-15"), Profile.NORMAL), 0, 20)
   .thenAccept(rows -> rows.forEach(row -> getLogger().info(row.id().toString())));
```

Search uses exact recorded name or UUID and inclusive **UTC** dates. Null fields mean no filter. `offset` starts at 0
and skips that many matches; `limit` selects 1 to 100 results. For the next 20 matches, use offset 20 and limit 20. Results
are newest first. Incomplete and unreadable sessions are skipped. A summary lookup does not reserve the file for later
opening. An open source protects its file from managed deletion until you close it.

| Open mode   | Behavior                                                          |
|-------------|-------------------------------------------------------------------|
| `READ_ONLY` | Random access. Does not run the full verification before opening. |
| `VERIFY`    | Verifies before opening and supports random access.               |
| `STREAM`    | Sequential frames. `frameAt` is unsupported.                      |

All three modes support explicit `source.verify()`. `open` checks the seal even in READ_ONLY and STREAM. `VERIFY` also
checks groups and tracks. A failed VERIFY open throws `IllegalStateException`. IO failures appear as
`UncheckedIOException`. Keep a source on the **same worker thread** from open through close. Its `frames(from, to)`
stream is lazy and includes recorded ticks in the inclusive range. Empty ticks are omitted. `frameAt(tick)` returns an
empty frame when no spine entry exists. Missing custom tracks yield empty samples. A reader does not interpolate missing
positions or conceal `TimelineEntry.Gap`.

```java
try (ReplaySource source = api.open(id, OpenMode.VERIFY)) {
    for (var score : source.track(SCORE).samples()) {
        Frame frame = source.frameAt(score.tick());
        // Use frame.entries() for typed event evidence at that tick.
    }
    try (var frames = source.frames(source.meta().firstTick(), source.meta().lastTick())) {
        frames.forEachOrdered(frame -> {
            for (TimelineEntry entry : frame.entries()) {
                if (entry instanceof TimelineEntry.Gap gap)
                    getLogger().warning("Missing ticks " + gap.fromTick() + " to " + gap.toTick());
            }
        });
    }
}
```

Movement positions use millionths of a block. A `Move.xMicros()` value becomes blocks after dividing by 1,000,000.
`Damage.amountMilli()` uses thousandths. Rotations are quantised, so consult the individual entry's Javadoc before
interpreting values.

## Troubleshooting

- No pre-roll usually means the feature is disabled, the player has just joined or changed worlds, or the available
  history has expired.
- An empty `frameAt` does not imply missing visual terrain. Visual data is stored outside the public typed frame API.
- `IllegalStateException` during capture often means wrong thread, an offline player, a repeated start, or exhausted
  recording capacity.
- Track read errors often mean a different descriptor instance was registered, the key's codec changed, or a payload
  failed validation.
- Gaps and partial terrain are explicit. Check the integrity verdict and coverage instead of assuming every requested
  sample survived.
