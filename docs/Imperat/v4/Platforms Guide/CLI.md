---
title: "CLI"
description: "The platform for standalone Java applications"
order: 7
---

# CLI (Command Line)

The CLI module integrates Imperat with standalone Java console applications. It is lightweight and has no platform dependencies.

## Constructing

```java
CommandLineImperat<ConsoleCommandSource> imperat = CommandLineImperat.builder(System.in)
    .build();
```

The builder requires an `InputStream` (typically `System.in`). Custom-source variant: `CommandLineImperat.builder(System.in, MyCustomSource.class, mapper)` — see [Custom Sources](../Execution-Pipeline/Custom-Sources).

To dispatch a command from the input stream:

```java
imperat.execute();                    // uses System output
imperat.execute(myConsoleLogger);     // uses a custom ConsoleLogger
```

Each call reads **one line** and runs it. To keep reading until the input ends, use `executeNextLine`, which returns `false` at the end:

```java
while (imperat.executeNextLine(ConsoleLogger.SYSTEM)) {
    // runs one command per line
}
```

:::info{label="Since 4.5.0"}
`executeNextLine` is new, and `execute()` can be called more than once. Blank lines are skipped. A line with an unknown command throws an `UnknownCommandException`. Catch it inside the loop to go on with the next line. At the end of the input, `execute()` throws a `NoSuchElementException`.
:::

## Default Argument Types

No platform-specific argument types are pre-registered. Only the core built-in types (String, Integer, Boolean, Double, Float, Long, Enum, UUID, etc.) are available.

## Context Argument Providers

| Type                                    | Value Provided                                     |
|-----------------------------------------|----------------------------------------------------|
| `ExecutionContext<ConsoleCommandSource>` | The current execution context.                     |
| `CommandHelp<ConsoleCommandSource>`     | The command help instance for the current context. |
| `InputStream`                           | The input stream passed to the builder.            |
| `PrintStream`                           | The `PrintStream` of the current source.           |

## Source Providers

| Type          | Behavior                                     |
|---------------|----------------------------------------------|
| `PrintStream` | Returns the underlying `PrintStream` origin. |

## Custom Exceptions

No platform-specific exception classes are defined for CLI.

## Pre-defined Responses

No platform-specific response keys are defined. Only the core `ResponseKey` defaults apply.
