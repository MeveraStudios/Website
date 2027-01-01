---
title: Find a replay
description: Browse by player, UTC date, profile or custom metadata.
order: 1
---

# Find a replay

Open `/relive list` or `/relive search player Alex`. Left-click a crystal to play, or right-click for its ID
and available actions. The compass opens search, the comparator filters profiles and the arrows change pages.
With `relive.anticheat.view`, click the **shield** to cycle between all recordings, anticheat starts and other
recordings. Hover over an
anticheat recording to see the first eight distinct checks and their flag counts. Any remaining flags
are grouped into a final count.
If you have the ID, run `/relive play <uuid>`. Press Tab to suggest recently browsed IDs.

![Recording browser with a selected replay](/assets/relive/browser.png)

## Search from chat

Search uses the recording's **UTC creation date**. Player names match exactly, ignoring case. A full player UUID also
works for older recordings without names.

```text
/relive search player Alex
/relive search player Alex from 2026-12-01 to 2026-12-15
/relive search profile FULL
/relive search metadata myplugin:fight_id 42
```

Right-click a result to copy its ID or select **Verify** to check the file for damage.
A valid file can still have gaps. Use `/relive gaps <uuid> [page]` to see what Relive missed, when and why.

A reported range can include moments that were captured correctly. Missing terrain is listed by chunk.
If coverage is unknown, Relive cannot confirm which chunks were recorded.

For access to personal matches only, see [StrikePractice](../Integrations/StrikePractice).
