---
title: Close and read recordings
description: Handle sealing, discarded sessions, integrity and replay data.
order: 6
---

# Close and read recordings

Call `stop()` on the server thread. Its future returns a searchable `ReplaySession` once the file is sealed
and the catalog has published it. `close()` waits for the same result and returns just the ID. Repeated calls
share the outcome, including after an automatic stop. Never block the server thread waiting for a result.

`CLOSED` and `ReliveSessionEndEvent` describe sealing. For a replay link or an immediate search, use the
future. If publication fails, the future fails and the sealed file stays on disk for recovery.

If no player movement, actor or terrain reached the writer, Relive discards the recording.
The close future completes exceptionally with `RecordingDiscardedException` and
`ReliveSessionEndEvent.discarded()` returns true. Skip replay links and rewards that require
a saved file. Markers, voice and custom tracks alone cannot provide a replay scene.
Playable recordings with missing chunks or gaps still return their session ID.

```java
match.stop()
     .thenCompose(saved -> api.openAsync(saved.id(), OpenMode.VERIFY, ReplaySource::durationTicks))
     .thenAccept(ticks -> getLogger().info("Verified " + ticks + " ticks"))
     .exceptionally(error -> {
         getLogger().log(Level.SEVERE, "Recording failed", error);
         return null;
     });
```

`sessionAsync(id)` returns an optional summary. `openAsync` runs the reader callback on a worker and
closes the source before completing. Return a detached value and keep the reader inside the callback.
The blocking `session(id)` and `open(id, mode)` methods require your own worker. Schedule Bukkit work
back on the server thread from completion callbacks.

```java
api.sessionAsync(id).thenAccept(found -> found.ifPresent(row -> getLogger().info(row.id().toString())));

api.search().player(playerId).profile(Profile.FULL)
        .since(LocalDate.now(ZoneOffset.UTC).minusDays(7))
        .limit(10).execute()
        .thenAccept(rows -> rows.forEach(row -> getLogger().info(row.id().toString())));
```

`execute()` snapshots the criteria and defaults to the first 20 results. For reusable criteria, build
`SessionFilter.builder().player(playerId).build()` and pass it to `api.search(filter)`.
`metadata(key, value)` updates one key. `metadata(map)` replaces all metadata criteria.

Search uses exact recorded name or UUID and inclusive **UTC** dates. Null fields mean no filter. `offset` starts at 0
and skips that many matches; `limit` selects 1 to 100 results. For the next 20 matches, use offset 20 and limit 20. Results
are newest first. Incomplete and unreadable sessions are skipped. A summary lookup does not reserve the file for later
opening. An open source protects its file from managed deletion until you close it.

### Handling failures

Use `reason()` to decide what to do. Log the exception with its cause for diagnostics. Invalid arguments
and wrong-thread calls remain Java programming errors. Asynchronous storage failures complete the future
exceptionally. A missing summary is `Optional.empty()`.

```java
try {
    var recording = api.recordPlayer(playerId).radius(2).start();
    // Retain the handle for later use.
} catch (RecordingException failure) {
    switch (failure.reason()) {
        case PLAYER_OFFLINE -> getLogger().info("The player left.");
        case CAPACITY_REACHED -> getLogger().warning("Recording capacity is busy.");
        default -> getLogger().log(Level.WARNING, "Could not start recording", failure);
    }
}
```

`RecordingDiscardedException` is a `RecordingException` with reason `DISCARDED`. Other failures include
`StorageException` for missing files, overload or publication failure, `TrackException` for invalid samples
or decoding errors, and `PlaybackException` for denied entry or a failed control. All extend `ReliveException`.
A chained future can wrap the error in `CompletionException`. Inspect its cause before checking the subtype.
A callback you supply to `openAsync` can also throw its own exceptions.

### Reading modes

| Open mode   | Behavior                                                          |
|-------------|-------------------------------------------------------------------|
| `READ_ONLY` | Random access. Does not run the full verification before opening. |
| `VERIFY`    | Verifies before opening and supports random access.               |
| `STREAM`    | Sequential frames. `frameAt` is unsupported.                      |

All three modes support explicit `source.verify()`. `open` checks the seal even in READ_ONLY and STREAM. `VERIFY` also
checks groups and tracks. A failed verification verdict reports `StorageException.Reason.VERIFICATION_FAILED`.
Keep a source on the **same worker thread** from open through close. Its `frames(from, to)`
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
- Check `RecordingException.reason()` when starting a recording fails. A wrong thread or repeated start
  is a programming error and still raises `IllegalStateException`.
- Track read errors often mean a different descriptor instance was registered, the key's codec changed, or a payload
  failed validation.
- Gaps and partial terrain are explicit. Check the integrity verdict and coverage instead of assuming every requested
  sample survived.
