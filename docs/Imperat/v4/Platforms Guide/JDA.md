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

The builder requires a `JDA` instance.

Commands are automatically synced to Discord as slash commands whenever you register or unregister a command.

## Slash Options

Each parameter of a method becomes an option of the slash command. Members can fill them in any order.

:::info{label="Since 4.5.0"}
Discord now shows what an option accepts:
:::

| In your code | On Discord |
|---|---|
| An enum or `@Values` with up to 25 values | Fixed choices to pick from |
| An enum or `@Values` with more values | Suggestions while typing, because Discord allows only 25 choices |
| `@Range` on a number | The minimum and maximum of the option |
| `@Suggest`, `@SuggestionProvider` or a type with suggestions | Autocomplete while typing |
| A [tooltip](/docs/Imperat/Suggestions#tooltips) | Part of the choice, such as `archer - A bow and 64 arrows` |

```java
@RootCommand("shop")
public class ShopCommand {

    @SubCommand("buy")
    public void buy(
            JdaCommandSource source,
            @Named("item") @Values({"sword", "bow", "shield"}) String item,
            @Named("amount") @Range(min = 1, max = 64) int amount
    ) {
        // "item" has three choices, and Discord refuses an amount above 64
        source.reply("You bought " + amount + "x " + item);
    }
}
```

[@PathwayCommand](/docs/Imperat/@PathwayCommand) methods with literals, such as `"ticket staff add <user>"`, become slash subcommands.

:::caution
- Discord shows at most 25 suggestions and waits at most 3 seconds for them. Imperat gives up after 2.5 seconds. Providers that need time should answer [asynchronously](/docs/Imperat/Suggestions#slow-suggestions).
- While an option is autocompleted there is no slash command event, so `slashEvent()` returns `null`. Permission checks and suggestion providers run at that moment too. Use `isAutoComplete()` to tell, and `user()`, `member()` or `guild()` instead of the event.
:::

## Who Can See and Use a Command

:::info{label="Since 4.5.0"}
`@DefaultPermissions` and `@PrivateReply` need Imperat 4.5.0 or newer.
:::

### @DefaultPermissions
Hides a slash command from members without the given Discord permissions:

```java
@RootCommand("purge")
@DefaultPermissions(Permission.MESSAGE_MANAGE)
public class PurgeCommand {

    @Execute
    public void purge(JdaCommandSource source, @Named("amount") @Range(min = 1, max = 100) int amount) {
        source.reply("Deleting " + amount + " messages");
    }
}
```

`Permission` is JDA's `net.dv8tion.jda.api.Permission` here. A member needs all permissions that you list. Without any, only administrators see the command.

Discord knows this setting for whole commands only. So the annotation belongs on a root command. On a subcommand or an `@Execute` method, the registration fails.

:::danger{label="READ THIS"}
This only hides the command. The admins of a server can show it to others, and it does not apply to direct messages or text commands. To really restrict a command, use Imperat's own [@Permission](/docs/Imperat/@Permission).
:::

### @PrivateReply
Shows the answers of a command only to the member who runs it:

```java
@RootCommand("token")
@PrivateReply
public class TokenCommand {

    @Execute
    public void show(JdaCommandSource source) {
        source.reply("Your token: ...");
    }

    @SubCommand("help")
    @PrivateReply(false)
    public void help(JdaCommandSource source) {
        source.reply("/token shows your token.");
    }
}
```

On a class, it holds for all its subcommands. The annotation nearest to the method decides, so `help` above answers publicly. If several `@Execute` methods belong to the same slash command, all of them answer privately as soon as one of them does.

Text commands have no private messages on Discord, so their private answers use the `privateReplies` setting of [Text Commands](#text-commands).

### For All Commands
The builder has defaults for commands without these annotations:

```java
JdaImperat<JdaCommandSource> imperat = JdaImperat.builder(jda)
    .defaultPermissions(name -> name.equals("setup") ? DefaultMemberPermissions.DISABLED : null)
    .privateReplies(path -> path.startsWith("ticket"))
    .build();
```

- `defaultPermissions` gets the name of a root command. `DISABLED` means administrators only, and `null` shows it to everyone.
- `privateReplies` gets the full name, such as `ticket staff add`. Use `privateReplies(true)` to make everything private.

Errors and warnings of slash commands are always private.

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

`JdaCommandSource` covers both kinds of invocation. `reply`, `send` and `sendPrivately` work for either. Use `isSlash()` or `isMessage()` to tell them apart. `isAutoComplete()` is `true` while Discord asks for suggestions.

:::info{label="Changed in 4.1.0"}
`origin()` returns a `GenericEvent`. Use `slashEvent()` or `messageEvent()` for the typed event. Each returns `null` for the other kind of invocation, and `slashEvent()` also while an option is autocompleted.
:::

## Default Argument Types

| Java Type  | Description                                      |
|------------|--------------------------------------------------|
| `User`     | Resolves a Discord user by ID or mention.        |
| `Member`   | Resolves a guild member by ID or mention.        |
| `Role`     | Resolves a guild role by ID or mention.          |

:::info{label="Since 4.1.0"}
`User` arguments given as an ID that is neither carried by the command nor cached are fetched from Discord, waiting at most 5 seconds. Since 4.5.0, this no longer blocks the thread that receives events.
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
| `NO_PERMISSION`  | `"You don't have permission to use this command."` | — |
| `ONLY_GUILD`     | `"Command is only available in the dedicated discord server, not DMs"` | — |
| `ONLY_SLASH_COMMAND` | `"This command only works as a slash command."` | — |
| `ONLY_TEXT_COMMAND`  | `"This command only works as a text command."`  | — |

The last four exist since 4.5.0.

