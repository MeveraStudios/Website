---
title: Anticheat recordings
description: Trigger player recordings on selected checks and restrict flag visibility.
order: 1
---

# Anticheat recordings

Choose which flags start a player recording in `config.yml`, then restart Paper. By default, recording
continues for 30 seconds after the last matching flag. [Pre-roll](../Recording/Pre-roll) adds the lead-up.
An existing manual recording gets a marker and keeps its original timer.

If several flags arrive together for one player, only the first gets a marker. Later flags can extend the recording.

## Choose a trigger

Enable `anticheat.enabled` and configure the matching entry under `anticheat.integrations`. Disable integrations you do not use. The bundled Grim entry is enabled with empty lists, so select checks before turning on the main switch. Merge one of the examples below into `config.yml` and restart Paper.

| Setting under `anticheat` | Default | Purpose |
| --- | --- | --- |
| `duration-seconds` | 30 | Time to keep recording after a matching flag |
| `cooldown-seconds` | 60 | Minimum interval between new automatic recordings for the same player |
| `radius-chunks` | 2 | Radius of the moving region around the flagged player |
| `profile` | NORMAL | Recording quality |
| `max-active-recordings` | 16 | Limit for concurrent anticheat recordings |

Give reviewers `relive.play` and `relive.anticheat.view`. Use the shield in `/relive list` to filter automatic recordings. Hover over a replay to see checks and counts. Click a red marker during playback to review the lead-up.

[Send a Discord alert](./Discord) after saving or [change how long evidence is kept](../Administration/Storage).

## GrimAC · Movement and Reach

To record movement flags including Simulation, set these options in `plugins/Relive/config.yml` and restart.

```yaml
anticheat:
  enabled: true
  integrations:
    grim:
      enabled: true
      checks: []
      categories: [MOVEMENT]
```

Add `Reach` to `checks` to include that combat check. Check names and categories ignore case.

## Intave · Hitbox and Killaura

Install [Intave 15](https://github.com/intave/intave/releases) alongside Relive.
For an Intave-only server, set these options in `config.yml` and restart Paper.

```yaml
anticheat:
  enabled: true
  integrations:
    grim:
      enabled: false
    intave:
      enabled: true
      checks: [Hitbox, Killaura]
```

Choose individual checks such as `Movement`, `Scaffold` or `Timer`. Names ignore case.
Relive skips suppressed flags and saves the violation level after each recorded flag.

## Vulcan · Reach variants

For **Vulcan**, install the plugin and turn on `enable-api` in
[Vulcan's configuration](https://vulcanac.net/wiki/other/api). In Relive's `config.yml`,
enable the integration and select the flags you want. This example records only Reach A
and disables Grim. Restart the server after changing these settings.

```yaml
anticheat:
  enabled: true
  integrations:
    grim:
      enabled: false
    vulcan:
      enabled: true
      checks: [Reach.A]
      categories: []
```

Use `Reach` for all variants or add Vulcan category names to `categories`. Either list can trigger a recording.

## FairPlay · Checks and categories

Install FairPlay and choose the checks or categories that should start a recording.

```yaml
anticheat:
  enabled: true
  integrations:
    grim:
      enabled: false
    fairplay:
      enabled: true
      checks: [EXACT_CHECK_NAME]
      categories: []
```

Replace `EXACT_CHECK_NAME` with the check name reported by FairPlay. Use `categories` for check types.
Both lists ignore case. Cancelled flags are ignored.

:::note{label="API testing only"}
**Tested with the FairPlay 4.1.9 API only.** The paid plugin still needs a live test.
:::

## Polar · Local and cloud checks

Install Polar with PolarLoader before starting the server.

```yaml
anticheat:
  enabled: true
  integrations:
    grim:
      enabled: false
    polar:
      enabled: true
      checks: []
      categories: [MOVEMENT, REACH, CLOUD]
```

For local checks, use a check name or a category such as `MOVEMENT`, `VELOCITY`, `REACH` or `KILL_AURA`.
For cloud checks, select `CLOUD` to include all of them or list names such as `AUTO_CLICKER` in `checks`.

Cloud markers show when the alert arrived, which can be later than the action. They have no violation level.

:::note{label="API testing only"}
**Tested with the [Polar 2.4.4 API](https://docs.polar.top/api-overview.html) only.** The licensed plugin still needs a live test.
:::
