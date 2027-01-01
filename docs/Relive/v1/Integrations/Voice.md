---
title: Simple Voice Chat
description: Enable positional voice playback and control who can record and listen.
order: 3
---

# Simple Voice Chat

Voice recording and playback are **off by default**. Install the
[Simple Voice Chat plugin](https://modrinth.com/plugin/simple-voice-chat) on Paper.
Speakers and reviewers who want audio need the matching client mod. Vanilla clients
can still watch the replay. Audio stays in the replay file, including copies and backups.

1. Tell players how speech is used, who can hear it and how long recordings are retained.
2. Enable the following in `plugins/Relive/config.yml` and restart the server.
3. Grant `relive.voice.record` only to consenting speakers. It defaults to false, even for operators.
   Speakers with permission see a notice when they join.
4. Give reviewers `relive.play` and `relive.voice.listen`. The listening permission defaults to operators.

```yaml
voice-chat:
  enabled: true
```

Both profiles record nearby speech and whispers. **Group chats are always excluded**, including open groups.
Reviewers hear speakers at their recorded positions and ranges. Voice follows pauses, seeks and speed
changes while preserving pitch. Very fast or slow speech can be harder to understand.

[Voice pre-roll](../Recording/Pre-roll) requires a separate opt-in. Disabling voice chat leaves saved audio intact.
Each replay can store up to 16 MiB of audio or 200,000 voice packets, whichever comes first.

## Test playback

Record a short exchange with two consenting players. Move between them in the replay, pause, seek and change the speed. If the scene is silent, check the client mod, both permissions and the viewer’s [replay settings](../Playback/Controls).
