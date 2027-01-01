---
title: Custom tracks
description: Store typed samples alongside a replay and handle admission failures.
order: 5
---

# Custom tracks

Register a descriptor once in `onEnable()` and reuse **that same object instance** for writes and reads. Keys use a
lowercase plugin namespace such as `ctf:score_v1`. `relive:` is reserved. Changing an incompatible payload format
warrants a new key. Up to 256 keys can be registered at once.

```java
private static final TrackDescriptor<Integer> SCORE =
        new TrackDescriptor<>("ctf:score_v1", TrackCodecs.INTEGER);

// In onEnable()
api.registerTrack(SCORE);

// During capture, on the server thread
TrackWriter<Integer> scores = match.track(SCORE);
if (!scores.write(3)) getLogger().warning("Score sample was dropped");

// In onDisable(), after stopping your recordings
api.unregisterTrack(SCORE);
```

`write(value)` uses the current server tick. The explicit overload still checks that tick.
Unregistering releases the key for the next plugin instance. Queued writes finish with their original codec.
Built-ins include `INTEGER`, `LONG`, `STRING` (UTF-8), `UUID` and `BYTES`. Never modify a submitted array.

To retrieve just the final result, use `lastSample`. It scans the envelopes and decodes only the last value.

```java
api.openAsync(id, OpenMode.READ_ONLY, source -> source.lastSample(SCORE))
        .thenAccept(last -> last.ifPresent(sample -> getLogger().info("Final score " + sample.value())));
```

For a complete snapshot, `source.track(SCORE)` decodes all samples. `first()` and `last()` return optional
samples. `at(tick)` returns **every** sample submitted at that absolute server tick in submission order.
`between(from, to)` includes both endpoints. The snapshot remains usable after the source closes.

The value should be immutable because encoding happens later on a worker. The codec must be thread-safe, deterministic
and independent of Bukkit state. A session has 256 pending plugin-track slots shared by all descriptors. `write` returns
false when admission fails and Relive records a gap. A true return means admitted, not sealed. Payloads are limited to 64
KiB. Encoding failure makes the close future fail. A track writer checks the current tick and must be used on the server
thread.

See [reading a recording](./Reading) for the close and read lifecycle.
