---
title: Custom tracks
description: Store typed samples alongside a replay and handle admission failures.
order: 5
---

# Custom tracks

Register a descriptor once in `onEnable()` and reuse **that same object instance** for writes and reads. Keys use a
lowercase plugin namespace such as `ctf:score_v1`. `relive:` is reserved. Changing an incompatible payload format
warrants a new key. Up to 256 keys can be registered for the service lifetime.

```java
private static final TrackDescriptor<Integer> SCORE =
        TrackDescriptor.<Integer>builder("ctf:score_v1")
                .codec(new TrackCodec<>() {
                    public byte[] encode(Integer value) {
                        return ByteBuffer.allocate(4).putInt(value).array();
                    }
                    public Integer decode(byte[] bytes) {
                        if (bytes.length != 4) throw new IllegalArgumentException("score");
                        return ByteBuffer.wrap(bytes).getInt();
                    }
                }).build();

// In onEnable(), on the main thread
api.registerTrack(SCORE);

// During capture, on the main thread
TrackWriter<Integer> scores = match.track(SCORE);
if (!scores.write(api.currentTick(), 3))
    getLogger().warning("Score sample was dropped");
```

The value should be immutable because encoding happens later on a worker. The codec must be thread-safe, deterministic
and independent of Bukkit state. A session has 256 pending plugin-track slots shared by all descriptors. `write` returns
false when admission fails and Relive records a gap. A true return means admitted, not sealed. Payloads are limited to 64
KiB. Encoding failure makes the close future fail. A track writer checks the current tick and must be used on the server
thread.

See [reading a recording](./Reading) for the close and read lifecycle.
