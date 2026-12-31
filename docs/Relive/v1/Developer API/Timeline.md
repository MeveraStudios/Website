---
title: Timeline and nametags
description: Add markers, restrict visibility and override recorded player labels.
order: 4
---

# Timeline and nametags

Use `api.currentTick()` for timestamps. It is an absolute server tick, **not seconds since the recording began**. A
`Frame.tick()`, track sample tick and annotation tick use that same clock. For an approximate relative time, subtract
`source.meta().firstTick()` and divide by 20. A recorded `TimelineEntry.Tick` supplies measured MSPT and TPS. Wall-clock
duration can differ under lag.

```java
long tick = api.currentTick();
match.marker("round-start", Map.of("map", "harbor"));
api.annotate(match.id(), new Annotation(
        tick, 2, "anticheat-flag", player.getEntityId(),
        Map.of("check", "reach", "measured", "4.31")));
```

`marker` is a severity-zero annotation with subject -1. `annotate` accepts an active session ID and the **current**
tick. Labels are at most 256 characters. Data has at most 32 fields, with 64-character keys and 256-character values.
The subject is a recorded entity ID or -1. Both methods are main-thread operations.

Set a custom spectator entry point during recording with
`match.setStartingPoint(new StartingPoint(x, y, z, yaw, pitch))` or `api.setStartingPoint(match.id(), point)`.
Coordinates are in the source world. The last setting wins. Without one, Relive calculates a starting point. A starting
point affects the viewer's camera, not capture coverage.

### Change a player's replay nametag between rounds

Call these methods on the main thread while the match is recording. They only affect the replay.

```java
UUID playerId = player.getUniqueId();

// When the player starts spectating
match.overrideNametag(playerId, new NametagOverride("<gray><player> <dark_gray>• Spectating"));

// When the player rejoins the fight
match.clearNametagOverride(playerId);
```

The replacement covers the entire display stack. Relive keeps capturing the original displays.
Clearing restores the latest captured state for viewers with `relive.nametags.view` and the username
for everyone else. Seeking restores the state at the target tick. The last call on a tick wins.
An uncleared replacement lasts until the recording ends.

:::note{label="Custom text is public by default"}
To restrict it, supply a viewer permission. Viewers without that permission keep their normal replay label.
:::

Use the session ID form when you only have the API.

```java
var review = new NametagOverride("<gold><bold>Review</bold><newline><player>",
        "arena.review", true, 0x60000000);
api.overrideNametag(sessionId, playerId, review);
// Later
api.clearNametagOverride(sessionId, playerId);
```

The last two arguments control text shadow and ARGB background color. Use zero for transparent.
Templates accept up to 256 characters of MiniMessage with colors, decorations, gradients, rainbow,
reset and newlines. `<player>` inserts the recorded username as literal text. Click and hover actions
are unavailable. Keep confidential information out of recordings shared as files, since permissions
only control what Relive displays during playback.

### Clickable timeline events

Call either method on the main thread while recording. The event uses the current tick.
The icon appears in the action bar and the double-Shift timeline. Aim at it to read the
name and description, then click to seek to the event.

```java
var capture = new TimelineEvent("\u2605", "#ffbc42",
        Set.of(TimelineEvent.Decoration.BOLD, TimelineEvent.Decoration.UNDERLINED),
        "Flag captured", "Red team took the lead at the blue base.");
match.timelineEvent(capture);

// With just the session ID, add another event when overtime begins.
api.timelineEvent(sessionId, new TimelineEvent("!", "#ff5544", "Overtime", "Sudden death"));
```

Use a single Unicode code point supported by the client font and one RGB hex color.
The optional style set accepts bold, italic, underlined, strikethrough and obfuscated.
Name and description are plain, single-line text limited to 32 and 128 UTF-16 units
respectively. An empty description is fine.

### Restricting markers to staff

Pass a permission node as the final argument to restrict a marker. Omit it for a public highlight.
Each viewer needs the named permission, even if they participated in the match.

```java
match.timelineEvent(new TimelineEvent("!", "#ff5544", "Review", "Inspect the last exchange", "arena.review"));
match.timelineEvent(new TimelineEvent("?", "#ffbc42", Set.of(TimelineEvent.Decoration.BOLD),
        "Referee note", "Check the knockback", "arena.referee"));
match.marker("referee-review", Map.of(), "arena.referee");
```

Hidden entries have no action bar icon, hover text, count, click target or previous/next stop.
Permission changes apply during playback. A public event sharing the same tick remains visible.
Built-in anticheat flags require `relive.anticheat.view`, including flags in existing recordings.
Relive also protects the pre-roll trigger for automatically flagged recordings.

Use `AreaCaptureOptions.builder().anticheatMarkers(true).build()` to add flags to a game timeline.
StrikePractice enables this by default. Staff can see the player, anticheat and check in each
active opted-in area capturing that player. A cooldown on starting a player recording does
not hide the marker. Automatic player recordings, retention and Discord alerts stay independent.

The annotation field `permission` is reserved for the viewer permission node.
Plugins reading the raw recording still receive the original data. Check permissions before
displaying annotations in your own UI. Server-side logs and Discord alerts remain independent.

### Overlapping markers

The strip has 32 cells. In a shared cell, flags and gaps outrank custom events, which
outrank round markers and ordinary notes. This determines the icon and click target.
Clicking a marker seeks one second before the selected event, clamped to the start
of playback. Hover times and previous/next navigation use the original event ticks.
Hovering shows the grouped events in chronological order, preserving recording order
within a tick. Groups larger than three cycle through pages every five seconds.
All saved events
remain readable as annotations with label `TimelineEvent.LABEL`. Use
`TimelineEvent.fromFields(annotation.data())` to recover the icon and hover text.

For structured data beyond markers, [register a custom track](./Tracks).
