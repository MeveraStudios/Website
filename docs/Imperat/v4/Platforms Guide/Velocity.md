---
title: "Velocity"
description: "Velocity proxy platform for Minecraft networks"
order: 3
---

# Velocity

The Velocity module integrates Imperat with Velocity proxy servers.

## Constructing

```java
VelocityImperat<MyPlugin, VelocityCommandSource> imperat =
    VelocityImperat.builder(plugin, proxyServer).build();
```

The builder requires **two** parameters:
- Your **plugin instance** (generic type `P`).
- The Velocity **`ProxyServer`** instance.

`VelocityImperat<P, S>` carries two type parameters — the plugin type `P` (so plugin-typed `ContextArgumentProvider`s are type-safe) and the canonical source type `S` (defaults to `VelocityCommandSource`). Custom-source variant: `VelocityImperat.builder(plugin, proxyServer, MyCustomSource.class, mapper)` — see [Custom Sources](../Execution-Pipeline/Custom-Sources).

## Brigadier Integration

:::info{label="Since 4.5.0"}
Players get the whole command tree, with colors, hints, subcommands and flags. Earlier versions only sent the command as one text.
:::

Your own argument types are shown as text. Use `brigadierType` to tell the client what they look like:

```java
VelocityImperat<MyPlugin, VelocityCommandSource> imperat =
    VelocityImperat.builder(plugin, proxyServer)
        .argType(Percent.class, new PercentArgument())
        .brigadierType(Percent.class, argument -> IntegerArgumentType.integer(0, 100))
        .build();
```

This only changes what the client shows. Imperat still reads and checks the value. Only the types of Brigadier itself are possible here, and not `greedyString()`.

:::note
- Values with `:` or `=` look red while typing, but they work.
- If a player lacks the permission for a command, the line is passed on to the backend server.
:::

## Default Argument Types

| Java Type      | Description                                    |
|----------------|------------------------------------------------|
| `Player`       | Resolves an online Velocity player by name.    |
| `ServerInfo`   | Resolves a registered backend server by name.  |

## Context Argument Providers

These are injected automatically when used as `@Context` parameters in command methods.

| Type                                   | Value Provided                                                                            |
|----------------------------------------|-------------------------------------------------------------------------------------------|
| `ExecutionContext<VelocityCommandSource>` | The current execution context.                                                          |
| `CommandHelp<VelocityCommandSource>`     | The command help instance for the current context.                                      |
| `ProxyConfig`                          | The Velocity proxy configuration.                                                         |
| `ProxyVersion`                         | The Velocity proxy version.                                                               |
| `ServerInfo`                           | The server the source player is currently connected to; throws `ONLY_PLAYER` if console.  |
| `PluginContainer`                      | The `PluginContainer` of the owning plugin.                                               |

## Source Providers

| Type                      | Behavior                                                                    |
|---------------------------|-----------------------------------------------------------------------------|
| `AdventureCommandSource`  | Returns the source as-is.                                                   |
| `CommandSource`           | Returns the underlying Velocity `CommandSource`.                            |
| `ConsoleCommandSource`    | Returns the console source; throws `ONLY_CONSOLE` if source is a player.    |
| `Player`                  | Returns the Velocity `Player`; throws `ONLY_PLAYER` if source is console.   |

## Custom Exceptions

No platform-specific exception classes are defined for Velocity.

## Pre-defined Responses

Held in `VelocityResponseKey`.

| Key                | Default Message                                                    | Placeholders |
|--------------------|--------------------------------------------------------------------|--------------|
| `ONLY_PLAYER`      | `"Only players can do this!"`                                      | —            |
| `ONLY_CONSOLE`     | `"Only console can do this!"`                                      | —            |
| `UNKNOWN_PLAYER`   | `"A player with the name '%input%' doesn't seem to be online"`     | `input`      |
| `UNKNOWN_SERVER`   | `"A server with the name '%input%' doesn't seem to exist"`         | `input`      |

## Registration Errors

:::info{label="Since 4.1.0"}
If Velocity rejects a command, `registerCommand` throws the error. Earlier versions only passed it to the error handler.
:::
