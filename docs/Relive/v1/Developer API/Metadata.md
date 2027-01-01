---
title: Searchable metadata
description: Index recordings by match ID and query them from a plugin.
order: 3
---

# Searchable metadata

Set immutable string metadata on either capture-options builder before starting.
Use namespaced keys owned by your plugin to avoid collisions.

```java
var recording = api.recordPlayer(playerId)
        .radius(2)
        .metadata("myplugin:fight_id", fightId.toString())
        .start();

// Later, on the server thread
recording.stop()
        .thenCompose(saved -> api.search().metadata(saved.metadata()).execute())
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
local index rebuilds and shared-storage downloads. With MongoDB, `stop()` waits for the verified upload
and catalog publication. You can query immediately after successful completion.
Metadata is fixed at recording creation and cannot be
edited after starting. Custom tracks remain available for time-varying plugin data.

Each recording accepts up to 32 entries. Keys are at most 128 characters and follow
`[a-z0-9_.-]+:[a-z0-9_./-]+`. Values are at most 512 Java UTF-16 code units and may be
empty. Nulls are rejected. Builders copy maps immediately.
