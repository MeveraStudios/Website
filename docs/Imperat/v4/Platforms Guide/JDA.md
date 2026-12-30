---
title: "JDA (Discord)"
description: "The JDA platform for discord"
order: 6
---

# JDA (Discord)

The JDA module integrates Imperat with Discord bots using JDA (Java Discord API). Commands are automatically mapped to Discord slash commands, and can optionally run from text messages too.

## Constructing

```java
JdaImperat<JdaCommandSource> imperat = JdaImperat.builder(jda)
    .build();
```

The builder requires a `JDA` instance. Custom-source variant: `JdaImperat.builder(jda, MyCustomSource.class, mapper)` — see [Custom Sources](../Execution-Pipeline/Custom-Sources).

Commands are automatically synced to Discord as slash commands whenever you register or unregister a command.

## Text Commands

:::info{label="Since 4.1.0"}
Registered commands can also run from messages, such as `!ban @user 1d`. Text commands are off unless you configure them.
:::

```java
JdaImperat<JdaCommandSource> imperat = JdaImperat.builder(jda)
    .textCommands(JdaTextCommands.builder()
        .prefixes("!")
        .triggers((event, word) -> word.equals("b") ? "ban" : null)
        .build())
    .build();
```

:::caution
Text commands need the `MESSAGE_CONTENT` gateway intent. Mentioning the bot works without it.
:::

A message runs a command when it starts with a prefix or a mention of the bot, followed by a trigger word. The rest of the message is parsed like any text input, so subcommands, quotes, flags and greedy arguments work.

| Builder method       | Default                             | Description                                                                 |
|----------------------|-------------------------------------|-----------------------------------------------------------------------------|
| `prefixes(...)`      | `"!"`                               | Fixed prefixes, or a function of the message (for per-server prefixes).     |
| `mentionPrefix(boolean)` | `true`                          | Whether mentioning the bot works as a prefix.                               |
| `commandNames(boolean)`  | `true`                          | Whether command names and aliases work as triggers.                         |
| `triggers(resolver)` | none                                | Maps custom words to a command path such as `"ticket staff"`.               |
| `privateReplies(replier)` | `JdaPrivateReplier.revealButton()` | How `sendPrivately` answers. Also `directMessage(fallback)` or `inChannel()`. |
| `filter(predicate)`  | accepts all                         | Which messages may run commands.                                            |
| `ignoreBots(boolean)`| `true`                              | Ignores bots and webhooks.                                                  |
| `typing(boolean)`    | `true`                              | Shows "typing…" while a command runs.                                       |
| `replyTargets(boolean)` | `false`                          | A reply to someone uses them as the first user argument if none was typed.  |

Discord allows ephemeral messages only as an answer to an interaction. That is why a text command answers privately through a "Show" button by default.

### The Command Source

`JdaCommandSource` covers both kinds of invocation. `reply`, `send` and `sendPrivately` work for either. Use `isSlash()` or `isMessage()` to tell them apart.

:::info{label="Changed in 4.1.0"}
`origin()` returns a `GenericEvent`. Use `slashEvent()` or `messageEvent()` for the typed event. Each returns `null` for the other kind of invocation.
:::

## Default Argument Types

| Java Type  | Description                                      |
|------------|--------------------------------------------------|
| `User`     | Resolves a Discord user by ID or mention.        |
| `Member`   | Resolves a guild member by ID or mention.        |
| `Role`     | Resolves a guild role by ID or mention.          |

:::info{label="Since 4.1.0"}
`User` arguments given as an ID that is neither carried by the command nor cached are fetched from Discord, waiting at most 5 seconds.
:::

## Context Argument Providers

| Type                                  | Value Provided                                           |
|---------------------------------------|----------------------------------------------------------|
| `ExecutionContext<JdaCommandSource>`  | The current execution context.                           |
| `CommandHelp<JdaCommandSource>`      | The command help instance for the current context.       |
| `SlashCommandInteractionEvent`       | The slash command event. Fails for a text command.       |
| `MessageReceivedEvent`               | The message event. Fails for a slash command.            |
| `MessageChannel`                     | The channel where the command was invoked.               |
| `JDA`                                | The JDA instance passed to the builder.                  |
| `Guild`                              | The guild where the command was invoked.                 |

## Source Providers

| Type     | Behavior                                                               |
|----------|------------------------------------------------------------------------|
| `Member` | Returns the guild member; throws `NoDMSException` if used in DMs.      |
| `User`   | Returns the Discord user who invoked the command.                      |

## Custom Exceptions

| Exception Class            | Trigger                                                              |
|----------------------------|----------------------------------------------------------------------|
| `NoDMSException`           | Thrown when a guild-only command is used in direct messages.          |
| `JdaArgumentParseException`| Thrown when a JDA-specific argument fails to parse.                  |
| `UnsupportedInvocationException` | Thrown when a command needs a slash command but ran from a message, or the reverse. |

The `NoDMSException` handler is registered by default and replies with:
`"Command is only available in the dedicated discord server, not DMs"`

## Pre-defined Responses

Held in `JdaResponseKey`.

| Key              | Default Message                  | Placeholders |
|------------------|----------------------------------|--------------|
| `UNKNOWN_USER`   | `"Unknown user: %input%"`        | `input`      |
| `UNKNOWN_MEMBER` | `"Unknown member: %input%"`      | `input`      |
| `UNKNOWN_ROLE`   | `"Unknown role: %input%"`        | `input`      |

