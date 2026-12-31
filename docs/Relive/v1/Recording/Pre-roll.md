---
title: Player pre-roll
description: Include recent movement and terrain before a recording starts.
order: 3
---

# Player pre-roll

**Pre-roll is off by default.** To save the moments before a player recording starts, add these settings
to `config.yml` and restart Paper.

```yaml
pre-roll:
  enabled: true
  seconds: 30
  radius-chunks: 1
```

With these settings, `/relive record player Alex 60 2` saves up to 30 seconds before the command
and 60 seconds after it. This also works for player recordings started by plugins or anticheat flags.

- **Keep 1 to 300 seconds** of history. History starts over when the player changes worlds or the server restarts.
  Busy servers may keep less history.
- **Set the radius** to `0` for one chunk, `1` for 3×3, `2` for 5×5 or `3` for 7×7. The smaller of the pre-roll
  and recording radii applies to the lead-up.
- **The lead-up includes** nearby players, skins, movement, aim, swings, damage and terrain.
  Brief block changes can be missed. Full equipment, inventory details and world effects start at the trigger.
- **For speech**, enable [voice chat](../Integrations/Voice) and set `pre-roll.voice: true` to include nearby speech.
  Tell players first. This keeps recent speech from players with `relive.voice.record` in memory even
  when no recording is running. Group chat stays excluded.

## Test the lead-up

Restart Paper. Have Alex stay in one world for at least 30 seconds, cross a chunk boundary and then start `/relive record player Alex 60 2`. Open the saved replay and look for the blue marker where the lead-up ends. [Anticheat triggers](../Integrations/Anticheat) use the same history.
