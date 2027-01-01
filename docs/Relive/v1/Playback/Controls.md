---
title: Timeline and controls
description: Seek to markers, follow players and customize the viewing experience.
order: 2
---

# Timeline and controls

Relive verifies the file before moving you into the review world. You can fly in Adventure mode. **Click a hotbar item
to use it.**

## Interactive timeline

![Opening the timeline and seeking in a duel](/assets/relive/timeline.gif)

**Double-tap Shift** to open a private, floating timeline. Aim at the strip to preview a time and click
to seek. Aim at a colored mark above the strip to see its details.
Click it to jump one second before the event, or to 0:00 if it happens in the first second.

A count like **×3** means several events share the marker. Keep aiming to read them all.
Groups larger than three cycle through pages every five seconds.

The outer arrows jump between marks. While playing, click **Previous** again within 1.5 seconds
of landing to jump one mark further back. If there’s no earlier mark, **Previous** jumps to 0:00.

The middle controls rewind, play or pause, and fast-forward.
Use **−** and **+** to change speed. Click the **sliders** in the upper left for replay settings. Press Esc to return to
the timeline.

Double-tap Shift again or click **×** in the upper right to close.
Opening pauses playback. Closing restores the previous playback state unless you changed it in the panel.

:::tip{label="Using the hotbar with the timeline open"}
Look away from the timeline to use your hotbar without closing the panel. Right-clicking the exit item leaves the replay even when you are aiming at a timeline control.
:::

The action bar shows elapsed time, a white playhead and total duration. Mint bars show progress.
Reviewers with `relive.anticheat.view` see a red **!** for anticheat flags. Gold **◆** marks a round end, purple **♦** a
plugin marker and blue **•**
the end of pre-roll. Orange bars mark capture gaps. When marks overlap, flags take priority.

## Default hotbar

| Slot | Item                   | Left-click          | Right-click                                                         |
|------|------------------------|---------------------|---------------------------------------------------------------------|
| 1    | Compass or ender pearl |                    | Pick a recorded player or jump to the subject of a player recording |
| 2    | Feather                | Slow down           | Speed up                                                            |
| 4    | Back arrow             | Change the interval | Rewind                                                              |
| 5    | Clock                  |                    | Pause or resume                                                     |
| 6    | Forward arrow          | Change the interval | Skip ahead                                                          |
| 8    | Comparator             |                    | Open replay settings                                                |
| 9    | Barrier                |                    | Exit playback                                                       |

## Viewer preferences

**Replay settings** let you change time of day, weather, player nametags, sounds, voice chat,
particles and the actionbar timeline. Left-click to cycle forward or right-click to go back.
Use the brush to restore server defaults. Your choices follow you across replays and reconnects
on this server. Other viewers and the recording stay unchanged. Voice and nametag permissions still apply.

By default, the arrows share one interval of **5, 10, 20 or 30 seconds**. The feather offers **0.5×, 1×, 2× and 4×**.
The selected
value appears in green. Sneak and right-click slot 1 to return to the starting view without rewinding, or slot 2 to
detach the camera.

## Playback commands

| Command                                      | Action                                             |
|----------------------------------------------|----------------------------------------------------|
| `/relive pause` · `/relive resume`           | Freeze or continue playback                        |
| `/relive seek 30`                            | Go to 30 seconds from the start                    |
| `/relive seek -5` · `/relive seek +5`        | Move five seconds relative to the current position |
| `/relive speed 0.5`                          | Watch at half speed                                |
| `/relive follow Alex` · `/relive follow off` | Attach or detach the follow camera                 |

Each online player can watch one replay at a time. Everyone can open the same recordings, regardless of
who joined first. Viewers share loaded recording data and can pause and seek independently.
Actual capacity depends on available memory and how many different recordings are open.

If another plugin blocks your return, resolve the conflict and retry with `/relive stop`. For a separate review server,
copy completed recordings to its own storage folder. Never share a writable folder between servers.

## Player labels

Replay players show their usernames by default. Relive also records formatted text displays
attached to players, including rank prefixes, clan tags and multiline labels. With UnlimitedNameTags
you can leave `forceDisableDefaultNameTag` enabled. Missing or unsupported labels fall back to the username.
New recordings preserve text shadows, background color, opacity, alignment, line width, scale,
vertical offset and visibility through walls for each display. For example, a small health bar
can sit above a full-size, shadowed rank without either one changing the other's appearance.

[Control access to recorded nametags](../Administration/Permissions) or [customize the hotbar](../Administration/Hotbar).
