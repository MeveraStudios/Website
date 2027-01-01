---
title: Playback and events
description: Authorize a viewer, handle replay events and customize exit behavior.
order: 7
---

# Playback and events

## Playback for a plugin-authorized viewer

Use the Paper `RelivePlayback` service from the Paper API module when a plugin owns access to a specific replay.
For example, the [StrikePractice addon](../Integrations/StrikePractice) checks a stored participant UUID
against the requesting player before starting playback. Resolve the service through Bukkit after Relive enables.

```java
var playback = getServer().getServicesManager().load(RelivePlayback.class);
if (playback != null && belongsToViewer(match, viewer.getUniqueId())) {
    playback.play(viewer, match.id(), () -> isEnabled() && viewer.hasPermission("myplugin.replays"))
            .thenCompose(visit -> {
                visit.pause();
                visit.speed(0.5);
                return visit.seek(visit.duration().dividedBy(2)).thenRun(visit::resume);
            })
            .exceptionally(error -> {
                getLogger().log(Level.WARNING, "Could not start or seek the replay", error);
                return null;
            });
}
```

Here `belongsToViewer` is your plugin's authorization check for that exact recording.
Use a trusted server-side selection. Never pass a player-supplied ID without checking ownership.
Call on the server thread. The callback replaces the staff permission for this visit only and runs
during entry and playback. Keep it cheap and free of IO. Returning false stops access.
Relive still verifies the file, applies its world policy, fires the cancellable entry event and
restores the viewer. This does not grant command, search or administrative permissions.

### Controlling a visit

`play` now returns a future of `PlaybackSession`. It completes after the first rendered frame. A denied,
cancelled or failed entry completes exceptionally. Use `playback.current(viewer)` for a started visit
and `playback.isWatching(viewer)` for a quick check. A handle belongs to one visit only.

| Operation | Behavior |
| --- | --- |
| `id()`, `position()`, `duration()` | Recording UUID and replay-relative times as `Duration` |
| `pause()`, `resume()`, `paused()` | Pause, continue or inspect the clock. Resuming at the end restarts playback. |
| `speed()`, `speed(multiplier)` | Read or set a finite multiplier above zero and up to 8 |
| `seek(time)`, `forward(amount)`, `rewind(amount)` | Move to a time or by a nonnegative interval, rounded to a tick |
| `follow(playerId)`, `unfollow()` | Attach to a visible recorded player by UUID or release the camera |
| `stop()` | Request normal exit and viewer restoration |

Run controls on the server thread. Seek futures complete after the scene is restored. Chain another seek
with `thenCompose`. An overlapping seek fails with `BUSY`, an expired handle fails with `ENDED`, and
an out-of-range time fails with `IllegalArgumentException`. Never block the server thread on these futures.
Use the playback end event to observe the final exit reason.

## Lifecycle events and ownership

The Relive Paper API jar contains `ReliveSessionStartEvent`, `ReliveAnnotationAddedEvent`, `ReliveSessionEndEvent`,
`ReliveReplayEnterEvent`, `RelivePlaybackStartEvent`, `ReliveReplayExitEvent` and `RelivePlaybackEndEvent` in `studio.mevera.relive.paper.api.event`. Register a Bukkit listener normally.
Events include sessions started through commands and other plugins, so filter by session ID when needed. Start is fired
inside `start()`. End includes a nullable failure. The close future is the direct completion signal for sessions your
plugin owns. End delivery can be missed during shutdown.

`ReliveReplayEnterEvent` runs on the main thread after scene loading and before the viewer changes world, inventory or
game mode. `event.viewer()` is still in the source world. Call `event.deny("Finish your match first.")` to cancel with a
message, or `event.setCancelled(true)` to use the default message. A plugin that provides placeholders can resolve them
for `event.viewer()` in its own listener and compare the result there. Relive does not require that plugin. Relive also
applies the configured world whitelist or blacklist independently of this event; an event listener cannot override a
blocked world.

`RelivePlaybackStartEvent` fires on the main thread after the replay starts. Its `sessionId()` and `viewerId()` identify
the recording and viewer. `RelivePlaybackEndEvent` fires once for that started playback after the playback slot is
released and Relive attempts to restore the viewer. It also fires on disconnect, world change, playback failure and
plugin shutdown; the viewer can be offline. A cancelled return teleport or missing return world may leave restoration
pending, so this event does not guarantee the viewer has returned. Neither playback event is cancellable. Requests
denied or stopped before playback starts do not produce a playback end event.

```java
@EventHandler
public void onReplayEnd(RelivePlaybackEndEvent event) {
    getLogger().info("Viewer " + event.viewerId() + " stopped replay " + event.sessionId());
}
```

### Identify why playback ended

Both `ReliveReplayExitEvent.reason()` and `RelivePlaybackEndEvent.reason()` return the same
`ReplayExitReason` for a started playback. Use the exit event to choose a destination or kit.
Use the end event for once-per-playback bookkeeping while your plugin is enabled.

| Reason | Trigger |
| --- | --- |
| `MANUAL` | Exit control or stop command |
| `COMPLETED` | Reserved for compatibility. The final frame pauses playback without firing exit events. |
| `DISCONNECT` | Viewer left or was kicked |
| `WORLD_CHANGE` | An external transfer moved the viewer out of the stage |
| `PERMISSION_LOST` | Viewer lost `relive.play` |
| `GAME_MODE_CHANGE` | Viewer left Adventure mode |
| `ERROR` | Playback failed after starting |
| `PLUGIN_DISABLE` | Relive was disabled while the server was running |
| `SERVER_SHUTDOWN` | Server stopped during playback |
| `UNKNOWN` | No saved cause, such as recovery after a crash or from an older version |

The first cause wins. For example, a cancelled manual exit followed by logout and recovery
still reports `MANUAL`. A return veto does not end playback a second time. During shutdown
Paper may disable your plugin before the end notification. A pending exit decision on login
still carries the saved reason.

### Choose a replay exit destination and inventory

Handle `ReliveReplayExitEvent` on the main thread to send a viewer to a lobby or restore a minigame kit.
The event is non-cancellable. By default Relive returns to the saved position and leaves the server inventory
alone. The replay hotbar exists only on the client. Use the setters in the listener and let Relive handle travel.

```java
@EventHandler
public void onReplayExit(ReliveReplayExitEvent event) {
    var lobby = Bukkit.getWorld("lobby");
    if (lobby == null || !event.viewer().hasPermission("example.lobby-kit")) return;
    event.setReturnLocation(lobby.getSpawnLocation());
    var kit = new ItemStack[event.viewer().getInventory().getSize()];
    kit[0] = new ItemStack(Material.COMPASS);
    event.setReturnItems(kit);
}
```

:::warning{label="Inventory replacement"}
**This example replaces the entire inventory**, including armor and offhand. Empty slots clear existing items. Use it only for players whose inventories your plugin manages. For a location-only change, omit the kit.
:::

`returnLocation()` and `returnItems()` return copies. A null inventory means no replacement.
Use the length and order of `PlayerInventory.getContents()`. The location must be finite and inside a loaded
gameplay world's border. Relive loads the target chunk asynchronously when needed.

If travel is cancelled, the viewer stays protected. A retry with `/relive stop` reuses the decision for that
connection. The kit is applied only after reaching the requested world within one block of the destination.
A redirect elsewhere keeps the live inventory. An external world change takes precedence over replay travel.

On disconnect or server shutdown, Relive keeps the recording ID and return point in player data. The exit
decision runs on reconnect and can run again after a previously vetoed return. Supply the kit from durable
plugin state each time. Relive does not persist replacement items or grant them on logout. Avoid one-time
rewards in this listener. `RelivePlaybackEndEvent` may already have fired by the time recovery runs.

Relive's public API lets plugins start and stop **their own handles**, query, open, annotate and add typed tracks. It
does not expose a public deletion or retention API, command session ownership, a visual-frame reader, or a method to
stop an arbitrary other plugin's active recording. Keep your own handles and close them when your plugin disables. The
API has no automatic permission check for your users.
