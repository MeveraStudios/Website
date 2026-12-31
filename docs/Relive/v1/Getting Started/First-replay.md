---
title: Your first replay
description: Record a small area, watch it and return to the live world.
order: 3
---

# Your first replay

Use an operator account or grant `relive.record` and `relive.play` on a test server. Pick a place where you can build.

## Record a short scene

Run this command while standing in the middle of your test area.

```text
/relive record area 1 30
```

The first number is the radius in chunks. A radius of one covers your chunk and its eight neighbors. The second number is the duration in seconds.

Build a short bridge, walk across it and break a block. Wait for the save message. To finish early, run `/relive active`, click **Stop** next to your recording and press Enter.

## Check the result

1. Run `/relive list` and left-click the newest recording.
2. Right-click the clock to pause. Double-tap Shift to open the timeline.
3. Click just before the block broke. Resume playback and watch the change from the side.
4. Right-click the barrier to exit. Check that you returned to your original location with your inventory restored.

If the recording is missing, start with [recording diagnostics](../Administration/Diagnostics). For longer sessions, see [recording modes](../Recording/Sessions).
