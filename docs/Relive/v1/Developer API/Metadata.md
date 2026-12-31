---
title: Searchable metadata
description: Index recordings by match ID and query them from a plugin.
order: 3
---

# Searchable metadata

Set immutable string metadata on either capture-options builder before starting.
Use namespaced keys owned by your plugin to avoid collisions.

```java
var metadata = Map.of("myplugin:fight_id", fightId.toString());
var recording = api.player(playerId, PlayerCaptureOptions.builder()
        .radiusChunks(2)
        .metadata(metadata)
        .build()).start();

// After the session seals and the storage backend publishes it
api.query(SessionFilter.all().withMetadata(metadata), 0, 20)
        .thenAccept(sessions -> {
            for (var session : sessions) {
                logger.info(session.id() + " " + session.metadata());
            }
        });
```

All supplied pairs must match. Keys and values are case-sensitive, with no prefix,
substring or regular-expression matching. An empty map adds no restriction. Combine
metadata with the existing player, profile and UTC date criteria. Query completion
runs asynchronously. Schedule Bukkit work on the server thread from your callback.

Metadata is exposed on `ReplaySession.metadata()` and `ReplaySource.meta().metadata()`.
It is stored in the sealed manifest and indexed by SQLite or MongoDB, so it survives
local index rebuilds and shared-storage downloads. MongoDB queries see it after the
background upload finishes. Sealing completes before asynchronous catalog publication,
so an immediate query after `close()` may not include the recording yet. Use a bounded asynchronous retry if needed. Metadata is fixed at recording creation and cannot be
edited after starting. Custom tracks remain available for time-varying plugin data.

Each recording accepts up to 32 entries. Keys are at most 128 characters and follow
`[a-z0-9_.-]+:[a-z0-9_./-]+`. Values are at most 512 Java UTF-16 code units and may be
empty. Nulls are rejected. Builders copy maps immediately.
