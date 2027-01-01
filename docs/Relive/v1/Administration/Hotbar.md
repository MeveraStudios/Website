---
title: Replay hotbar
description: Move controls, configure speed choices and add custom buttons.
order: 3
---

# Replay hotbar

Edit `hotbar.yml` in `plugins/Relive/`. Use
`/relive reload` with `relive.admin` to update current viewers without restarting their replay.
The file counts from **0 through 8**. Slot 0 is the first item in the [playback table](../Playback/Controls).
Moving a control moves both clicks and its sneak action. Changing its material never changes its action.

Set server defaults under `defaults` in `hotbar.yml`. Existing viewers keep their explicit choices.
On older layouts, Relive adds the comparator only if slot 7 is free. To move it, set
`items.settings.slot` to a free slot. Menu text lives under `settings` in the language file.
Some Minecraft effects combine sound and particles in one event. Turning either off hides the whole
event. The client may still produce its own sounds and particles from movement and animations.

## Control options and custom button examples

Each item accepts `enabled`, `slot`, `material` and `custom-model-data`. Use Paper material names
such as `CLOCK`. Use `paused-material` and `paused-custom-model-data` under `pause` for the resume
button, or `single-material` and `single-custom-model-data` under `players` for direct teleport.

Set item names and descriptions under `controls`
in `languages/en_US.yml`
or your selected translation. Use `name` for the title and `lore` for the description. Set `lore: []` to hide it.

The speed item accepts `<speed>` and `<speeds>`. Arrows accept `<seconds>` and `<intervals>`.
The lists highlight the current choice. Set up to 16 increasing values per list. Playback starts at
1×. A removed seek interval resets to the first choice. Replay speed stays unchanged.

For example, put a button in the empty third slot under the existing `buttons` section.

```yaml
buttons:
  replay-id:
    enabled: true
    slot: 2
    material: PAPER
    permission: relive.play
    command: "minecraft:tell <player> Replay ID: <session>"
```

In the language file, match the button ID exactly. Every enabled custom button needs a name.
The bundled English file already defines `replay-id`. For your own IDs, add the matching entry
to each language you use. Custom lore is optional.

```yaml
controls:
  buttons:
    replay-id:
      name: "<aqua>Replay ID</aqua>"
      lore:
        - "<gray>Right-click to show the recording ID in chat.</gray>"
```

:::warning{label="Custom buttons run as the server console"}
Only configure trusted commands. Use one command without a leading slash.
:::

Commands can insert the viewer name `<player>`, viewer UUID `<uuid>` and recording UUID
`<session>`. The optional permission is checked on right-click. A viewer can run one button per second
across all custom buttons. The bundled example is disabled.

Invalid settings such as duplicate slots or unknown materials keep the previous settings on reload.
At startup Relive logs the error and uses the default layout.
