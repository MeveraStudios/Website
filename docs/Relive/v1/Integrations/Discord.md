---
title: Discord notifications
description: Send a replay command to a private staff channel after a recording saves.
order: 2
---

# Discord notifications

Relive sends one Discord message when a recording with matching anticheat flags saves successfully.
It includes the player, flagged checks, recording details and a copyable replay command. Discord receives the summary
only.

1. Open `discord.yml` in `plugins/Relive/` and set `enabled: true`.
2. Paste your webhook URL into `webhook-url` or set `RELIVE_DISCORD_WEBHOOK_URL`. The environment variable takes
   priority.
3. Set `server.name` in `config.yml` so staff know where to run the command. Run `/relive reload`.

You can customize the message and sender in `discord.yml`. If a notification fails, check the server log.
With MongoDB, the replay may take a moment to appear on other servers.

## Check delivery

After a matching recording saves, check the channel for the recording ID and run the command on the named server. This example uses simulated flags.

![Example Relive webhook with checks and a replay command](/assets/relive/discord.png)

If no message arrives, verify that [anticheat recording](./Anticheat) is active, the checks match and the recording finished saving. A manual test recording without flags will not trigger a message. Treat the webhook URL as a secret.
