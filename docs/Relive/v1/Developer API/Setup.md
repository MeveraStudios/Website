---
title: API setup
description: Connect to the Relive service from a Paper plugin.
order: 1
---

# API setup

This guide is for Paper plugins that start recordings, add evidence, or inspect sealed sessions. The public Java
contract lives in `api/`. The `:paper-api` module in `platforms/paper/api/` adds Bukkit events and playback. Relive's in-game viewer uses additional private visual tracks. The public reader currently
exposes the **typed event timeline and your registered custom tracks**. It does not expose chunk snapshots, skins, or
visual frames through `ReplaySource`.

## Imports and migration

Keep `studio.mevera.relive.api.ReliveApi` as your service entry point. Recompile plugins built against
the previous flat packages, including listeners. Recordings need no conversion.

| Package | Use it for |
| --- | --- |
| `studio.mevera.relive.api.recording` | `ReplayRecorder`, `Profile`, regions, camera and nametag options |
| `studio.mevera.relive.api.search` | `ReplaySession` summaries, `ReplaySearch` and `SessionFilter` |
| `studio.mevera.relive.api.playback` | `ReplaySource`, frames, file metadata and verification |
| `studio.mevera.relive.api.timeline` | Recorded entries, annotations and timeline markers |
| `studio.mevera.relive.api.track` | Custom track descriptors, codecs, readers and writers |
| `studio.mevera.relive.api.exception` | Operational failures and their reason codes |
| `studio.mevera.relive.paper.api` | `RelivePlayback` service and live `PlaybackSession` controls |
| `studio.mevera.relive.paper.api.event` | Paper events and `ReplayExitReason` |

## Use the installed jar

If you have the plugin jar, put a copy in your development project's `libs/` folder. Keep the dependency compile-only. Paper loads Relive on the server.

```kotlin
dependencies {
    compileOnly(files("libs/Relive-1.0.jar"))
}
```

## Build the API from source

Use Java 25 and declare Relive as a dependency in your plugin descriptor. Install only the Relive plugin
on the server. Keep its API dependencies compile-only so Bukkit and your plugin use the same service and event classes.

| Your plugin needs | Maven dependency | Jars for a manual build |
| --- | --- | --- |
| Recording, tracks, catalog queries and reading | `studio.mevera:relive-api:1.0` | `api/build/libs/api-1.0.jar` |
| All of the above, plus Bukkit events and authorized playback | `studio.mevera:relive-paper-api:1.0` | The API jar above and `platforms/paper/api/build/libs/relive-paper-api-1.0.jar` |

These coordinates are for local development. Relive has not been published to Maven Central.
From the Relive checkout, publish both modules to your local Maven repository with Java 25.

```shell
./gradlew :api:publishToMavenLocal :paper-api:publishToMavenLocal
```

On Windows use `gradlew.bat`. In your plugin's Gradle build, the Paper integration brings in the recording API
automatically. Keep your existing dependency on Paper itself.

```kotlin
repositories {
    mavenLocal()
    mavenCentral()
    maven("https://repo.papermc.io/repository/maven-public/")
}

dependencies {
    compileOnly("io.papermc.paper:paper-api:26.1.2.build.74-stable")
    compileOnly("studio.mevera:relive-paper-api:1.0")
}
```

For manual jar dependencies, run `./gradlew :api:build :paper-api:build`, then copy the jars from the table
into your plugin's `libs` directory. Use `compileOnly(files("libs/api-1.0.jar", "libs/relive-paper-api-1.0.jar"))`
in place of the Relive Maven dependency. The build also creates source and Javadoc jars for both modules.

## Register the dependency and get the service

```yaml
# plugin.yml in your plugin
depend: [Relive]
```

```java
import studio.mevera.relive.api.ReliveApi;
import org.bukkit.Bukkit;
import org.bukkit.plugin.java.JavaPlugin;
import java.util.Objects;

public final class MyPlugin extends JavaPlugin {
    private ReliveApi relive;

    @Override public void onEnable() {
        relive = Objects.requireNonNull(
                Bukkit.getServicesManager().load(ReliveApi.class),
                "Relive service unavailable");
    }
}
```

The dependency makes Paper enable Relive before your plugin. The service is unregistered when Relive disables. Your plugin
controls authorization for its own commands. Relive does not apply `relive.record` or `relive.admin` to calls made through
the service.

Continue with [creating a recording](./Recording) and [closing it safely](./Reading).
