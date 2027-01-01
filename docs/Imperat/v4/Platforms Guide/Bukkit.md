---
title: "Bukkit/Spigot/Paper"
description: "The Bukkit/Spigot/Paper Platform for Minecraft servers"
order: 1
---

# Bukkit

The Bukkit module integrates Imperat with Bukkit/Spigot/Paper servers.

## Constructing

```java
BukkitImperat<BukkitCommandSource> imperat = BukkitImperat.builder(plugin)
    .build();
```

The builder requires a `Plugin` instance. Call `build()` **in `onEnable()`**: before that, the plugin is not enabled and building fails. To register commands even earlier, see [Registering From a Bootstrapper](#registering-from-a-bootstrapper).

:::danger{label="READ THIS"}
On Paper 1.20.6 and newer, Paper collects the commands right after `onEnable()`. If you build Imperat later, for example in a scheduled task, commands still work, but Imperat logs a warning and players do not get the full Brigadier support.
:::

There is nothing to clean up in `onDisable()`. Custom-source variant: `BukkitImperat.builder(plugin, MyCustomSource.class, mapper)` — see [Custom Sources](../Execution-Pipeline/Custom-Sources).

## Platform-Specific Options

| Method                            | Description                                                                                       |
|-----------------------------------|---------------------------------------------------------------------------------------------------|
| `setAdventureProvider(provider)`  | Overrides the auto-detected Adventure provider with a custom one.                                 |
| `setOverrideBrigadierMessaging(boolean)` | On modern Paper, a player who runs a command without its permission gets Imperat's message instead of "Unknown command". Default `true`. |
| `brigadierType(type, factory)`    | Chooses how the client shows your own argument types, see [below](#brigadier-types-for-your-own-arguments). Since 4.5.0. |


### Brigadier Integration
Brigadier is the command system of Minecraft. With it, the client knows the structure of your commands, colors what the player types and marks mistakes. The integration is **automatic**. Imperat picks the best way for the server it runs on:

| Server | What players get |
|---|---|
| Paper 1.20.6 and newer | Paper's own command API, with the native Minecraft types of Paper |
| Paper 1.13 to 1.20.5 | The full command tree, sent through Paper's Brigadier event |
| Spigot 1.13 to 1.18 | The full command tree, through Commodore |
| Everything else | The normal command map of Bukkit, with tab completion |

:::info{label="Changed in 4.5.0"}
- Paper 1.20.6 to 1.21.4 use Paper's modern API now. Create Imperat in `onEnable()` there.
- Minecraft 26.4 is supported. Up to 4.1.1, a command with a value flag did not register there.
- Commands can be registered and unregistered while the server runs.
- Completion works behind `/execute ... run` and `/return run`.
:::

Paper sends an argument as the matching Minecraft type where there is one: `Player`, `OfflinePlayer`, `Location`, `World` and target selectors everywhere, and also `GameMode`, `ItemStack`, `NamespacedKey` and `UUID` from 1.20.6.

:::note
You may see hints with a number, such as `<flag_2>`. Minecraft asks only one of several arguments for completions, so Imperat gives them different names.
:::

### Brigadier Types for Your Own Arguments

:::info{label="Since 4.5.0"}
On Paper 1.20.6 and newer, you can choose the Brigadier type of your own argument types.
:::

The client does not know your types, so it shows their values as plain text. With `brigadierType`, you tell it what the value looks like:

```java
BukkitImperat<BukkitCommandSource> imperat = BukkitImperat.builder(plugin)
    .argType(Percent.class, new PercentArgument())
    .brigadierType(Percent.class, argument -> IntegerArgumentType.integer(0, 100))
    .build();
```

Now the client colors a number from 0 to 100 and marks `150` in red while the player types. `IntegerArgumentType` is the class from `com.mojang.brigadier.arguments`.

- **Imperat still decides.** The type only changes what the client shows. A player can send a red value, and then your `PercentArgument` reads and refuses it.
- **Suggestions stay yours.** To use those of the Brigadier type, wrap the factory in `BrigadierTypeFactory.withNativeSuggestions(...)`. This fits Minecraft types such as `ArgumentTypes.entities()` of Paper.
- **Possible types** are those of Brigadier, those of Paper's `ArgumentTypes`, and a `CustomArgumentType` built on one of them. Do not use `greedyString()` or `signedMessage()`.
- Greedy arguments, values of flags and the sides of an `Either` always stay text. For `Location`, the setting has no effect.
- On older servers and Spigot, nothing changes. If your plugin also supports servers before 1.13, do not call the method there, because they do not have the classes of Brigadier.

## Default Argument Types

| Java Type         | Description                                         |
|-------------------|-----------------------------------------------------|
| `Player`          | Resolves an online player by name.                  |
| `OfflinePlayer`   | Resolves an offline player by name.                 |
| `Location`        | Parses a world location (x, y, z, yaw, pitch).     |
| `World`           | Resolves a loaded world by name.                    |
| `TargetSelector`  | Parses entity selectors (`@p`, `@a`, `@e`, `@r`).  |
| `GameMode`, `ItemStack`, `NamespacedKey` | Read like in Minecraft's own commands. Paper 1.20.6 and newer. |

`OfflinePlayer` suggests every player who ever joined, which can be a long list. Add `@OnlineOnly` to the parameter to suggest only players who are online. Names of offline players are still accepted:

```java
@Execute
public void stats(Player sender, @OnlineOnly OfflinePlayer target) {
    sender.sendMessage("Stats of " + target.getName());
}
```

## Context Argument Providers

These are injected automatically when used as `@Context` parameters in command methods.

| Type                               | Value Provided                              |
|------------------------------------|---------------------------------------------|
| `ExecutionContext<BukkitCommandSource>` | The current execution context.          |
| `CommandHelp<BukkitCommandSource>`     | The command help instance for the current context. |
| `Plugin`                           | The plugin instance passed to the builder.  |
| `Server`                           | The Bukkit `Server` instance.               |

## Source Providers

These are injected automatically when used as the first (source) parameter in command methods.

| Type                      | Behavior                                                                 |
|---------------------------|--------------------------------------------------------------------------|
| `AdventureCommandSource`  | Returns the source as-is (it implements `AdventureCommandSource`).       |
| `CommandSender`           | Returns the underlying Bukkit `CommandSender`.                           |
| `ConsoleCommandSender`    | Returns the console sender; throws `ONLY_CONSOLE` if source is a player.|
| `Player`                  | Returns the Bukkit `Player`; throws `ONLY_PLAYER` if source is console.  |

## Custom Exceptions

| Exception Class                  | Trigger                                      |
|----------------------------------|----------------------------------------------|
| `BrigadierUnsupportedException`  | Thrown when Brigadier is not available on the server version. |

## Pre-defined Responses

Held in `BukkitResponseKey`.

| Key                        | Default Message                                                              | Placeholders                                                      |
|----------------------------|------------------------------------------------------------------------------|-------------------------------------------------------------------|
| `ONLY_PLAYER`              | `"Only players can do this!"`                                                | —                                                                 |
| `ONLY_CONSOLE`             | `"Only console can do this!"`                                                | —                                                                 |
| `UNKNOWN_PLAYER`           | `"A player with the name '%input%' doesn't seem to be online"`               | `input`                                                           |
| `UNKNOWN_OFFLINE_PLAYER`   | `"A player with the name '%input%' doesn't seem to exist"`                   | `input`                                                           |
| `UNKNOWN_WORLD`            | `"A world with the name '%input%' doesn't seem to exist"`                    | `input`                                                           |
| `INVALID_LOCATION`         | `"&4Failed to parse location '%input%' due to: &c%cause%"`                   | `input`, `inputX`, `inputY`, `inputZ`, `inputYaw`, `inputPitch`, `cause` |
| `INVALID_SELECTOR_FIELD`   | `"Invalid field-criteria format '%criteria_expression%'"`                    | `input`, `criteria_expression`                                    |
| `UNKNOWN_SELECTOR_FIELD`   | `"Unknown selection field '%field_entered%'"`                                 | `input`, `field_entered`                                          |
| `UNKNOWN_SELECTION_TYPE`   | `"Unknown selection type '%type_entered%'"`                                   | `input`, `type_entered`                                           |
| `SELECTOR_INVALID_NUMERIC_VALUE` | `"Invalid %numeric_type% value '%input%'"`                             | `input`, `numeric_type`                                           |
| `SELECTOR_INVALID_RANGE_FORMAT`  | `"Invalid range format '%input%'%reason%"`                             | `input`, `reason`                                                 |
| `SELECTOR_UNKNOWN_GAMEMODE`      | `"Unknown gamemode '%input%'"`                                         | `input`                                                           |
| `SELECTOR_UNKNOWN_ENTITY_TYPE`   | `"Unknown entity-type '%input%'"`                                      | `input`                                                           |
| `SELECTOR_DISTANCE_PLAYER_ONLY`  | ``"Only players can use the field=`distance`"``                        | —                                                                 |
| `SELECTOR_UNKNOWN_SORT_OPTION`   | `"Unknown sort option '%input%'"`                                      | `input`                                                           |

## Registering From a Bootstrapper

:::info{label="Since 4.5.0"}
For Paper plugins with a `paper-plugin.yml`, on Paper 1.20.6 and newer.
:::

Data packs are loaded before plugins are enabled. A function in a data pack therefore cannot use a command that is registered in `onEnable()`. A Paper plugin can register its commands in its **bootstrapper** instead, which runs earlier.

First, create Imperat with `ImperatBootstrap` and pass it to your plugin:

```java
public final class MyBootstrap implements PluginBootstrap {

    private BukkitImperat<BukkitCommandSource> imperat;

    @Override
    public void bootstrap(BootstrapContext context) {
        imperat = ImperatBootstrap.builder(context).build();
        imperat.registerCommand(WarpCommand.class);
    }

    @Override
    public JavaPlugin createPlugin(PluginProviderContext context) {
        return new MyPlugin(imperat);
    }
}
```

Then connect it to the plugin in `onEnable()`:

```java
public final class MyPlugin extends JavaPlugin {

    private final BukkitImperat<BukkitCommandSource> imperat;

    MyPlugin(BukkitImperat<BukkitCommandSource> imperat) {
        this.imperat = imperat;
    }

    @Override
    public void onEnable() {
        imperat.bindPlugin(this); // from now on, the commands run
    }
}
```

Name the bootstrapper in your `paper-plugin.yml`:

```yaml
name: MyPlugin
version: '1.0'
main: my.plugin.MyPlugin
bootstrapper: my.plugin.MyBootstrap
api-version: '1.21'
```

- Before `bindPlugin`, the server knows the commands, but running one fails with a message that says so.
- The **constructor** and the dependencies of a command class are resolved in the bootstrapper, so they cannot use the server, `Bukkit` or your plugin. The command methods can.
- A function whose command has a `World` argument only loads with the next `/minecraft:reload`, because no world exists at the first load.

:::caution
Paper refuses `/reload` on a server with such commands. `/minecraft:reload` works.
:::
