---
title: Platforms
description: Explore the different platforms supported by Imperat
category: Introduction
order: 2
---

# Supported platforms
Imperat supports various platforms as shown in the table below:

| Platform Name     | Compatible Platforms           | Supported Versions          |
|-------------------|--------------------------------|-----------------------------|
| imperat-bukkit    | Bukkit / Spigot / Paper        | 1.8.8 - 26.4                |
| imperat-bungee    | BungeeCord / Waterfall         | 1.21-R0.4                   |
| imperat-velocity  | Velocity                       | 3.5.0                       |
| imperat-minestom  | Minestom                       | 1.21.11, 26.2 and newer     |
| imperat-jda       | JDA (Java Discord API)         | 6.7.0                       |
| imperat-hytale    | Hytale Game                    | 0.8.3                       |
| imperat-cli       | Any OS / Console               | Any version                 |


## Platform Differences
The main differences between all platforms are the implementation of `Imperat` that represents the framework on this platform
 along with the Implementation of `CommandSource` that represents the command-sender on this platform.
They are following the naming format: `<platform>Imperat`, Same with the senders/sources : `<platform>CommandSource` (except for CLI)
as shown in the table below:

| Platform Name      | Implementation to Use         | CommandSource (Command Sender)     |
|--------------------|-------------------------------|-----------------------------|
| imperat-bukkit     | `BukkitImperat`               | `BukkitCommandSource`              |
| imperat-bungee     | `BungeeImperat`               | `BungeeCommandSource`              |
| imperat-velocity   | `VelocityImperat`             | `VelocityCommandSource`            |
| imperat-minestom   | `MinestomImperat`             | `MinestomCommandSource`            |
| imperat-jda        | `JdaImperat`                  | `JdaCommandSource`                 |
| imperat-hytale     | `HytaleImperat`               | `HytaleCommandSource`              |
| imperat-cli        | `CommandLineImperat`          | `ConsoleCommandSource`             |


### BUKKIT Brigadier Integration

The Bukkit module uses Brigadier, the command system of Minecraft, wherever the server has it. There is nothing to turn on:

```java
BukkitImperat<BukkitCommandSource> imperat = BukkitImperat.builder(this).build();
```

On Paper 1.20.6 and newer, it uses Paper's own command API with the native Minecraft types. Older Paper versions and Spigot up to 1.18 send the full command tree to the players as well. All other servers use the normal command map with tab completion. The [Bukkit](/docs/Imperat/Bukkit) page has the details.

:::danger{label="READ THIS"}
Do **NOT** register your commands within your plugin's `plugin.yml` file. Imperat handles registration dynamically and internal conflicts may occur if defined in both places.
:::