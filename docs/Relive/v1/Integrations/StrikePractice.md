---
title: StrikePractice
description: Record games automatically and let players review their own results.
order: 4
---

# StrikePractice

## Install the addon

The tested setup uses StrikePractice 4.1.0, Paper 26.1.2 build 74 and Java 25. Use a StrikePractice build that fires `FightDeathEvent` before round and match results so the final death marker is captured.

1. Install StrikePractice, Relive and the matching `ReliveStrikePractice` addon jar in the same Paper server's `plugins/` folder.
2. Set both corners of each StrikePractice arena. Allow replay entry from the lobby in [Relive's world rules](../Administration/Permissions). Restart Paper.
3. Leave `relivestrike.myreplays` enabled for players. Keep `relive.play` for staff because it opens the whole catalog.
4. Finish a duel, return to the lobby and wait for the recording to save. Leave any party, queue, fight, event, spectator session or kit editor before watching.

## Watch your matches

![Ranked victory and Elo change in the match browser](/assets/relive/ranked.png)

Run **`/myreplays`** in the lobby to browse your completed matches, newest first.
Click a match to watch. Use Relive's hotbar to pause, seek, change speed, jump to a player or leave.
Each page holds 45 games by default. The arrows on the bottom row change pages.

New match replays open at the arena's configured center spawn, facing the saved direction.
Returning to the start uses the same location. If the center is missing or outside the recorded
region, Relive calculates a viewing position near the action.

- Duels show **Alice vs Bob**. Party challenges show **Alice's Party vs Bob's Party** using the owners at match start.
- Party split and FFA show the owner's party and mode. Bot games identify the opposing side as Bot or Bots.
- Green banners mean **Victory**, red banners mean **Defeat**, and gray banners mean no winner was recorded.
  Older matches without result data keep their sword icon and remain playable.
- Hover to see ranked status, kit, mode, arena, duration, UTC date and a roster preview for parties.
  Your hits, best combo and potion usage appear when available.
- Ranked matches show your kit Elo before and after the match, for example **992 → 1002 (+10)**.
  If StrikePractice hasn't reported a change within ten ticks, the addon marks the change unavailable.

After a successful save, online participants get a clickable **[Watch Replay]** in chat.
The addon waits up to ten seconds for you to return to the lobby. If you're still busy, use
the button once you're back. After a restart or if the link has expired, open `/myreplays` instead.

## Match timeline

Double Shift while watching a new recording. Aim at an icon to see who was involved,
then click to jump to that moment.

| Icon | Moment                                                                           |
|------|----------------------------------------------------------------------------------|
| ⚔   | First damaging hit between recorded players in each round, including projectiles |
| ♥   | A player used a Totem of Undying                                                 |
| ☠   | StrikePractice reported a death, with the killer when known                      |
| ▶    | StrikePractice started another round                                             |
| ♦   | Round ended, with the winning players when known                                 |
| ★   | Match ended, with the winning players or bots when known                         |

A best-of match stays in one recording. Close events can share a timeline cell.

When a fighter switches to spectating, the replay shows their name in gray with an
`[S]` prefix, for example `[S] Alex`. This includes breaks between rounds and the time
after the final death while the loser spectates before teleporting out. Their usual nametag
returns when they stop spectating. This applies only to match participants and follows
the replay as you seek.
For example, the deciding death and the match result can appear as one icon.
Hover over that icon to see both events. Keep aiming to read additional pages in larger groups. Use a Relive build with
the TimelineEvent API.

## Staff review

Use `/replaysof <player>` in the lobby to browse another player's StrikePractice matches.
The permission `relivestrike.replaysof` defaults to operators. It works independently of
`relivestrike.myreplays` and `relive.play`. Removing staff access also ends active staff playback.

For example, `/replaysof Alice` shows Alice's results, Elo changes and combat stats, even if
you played against her. Tab completion suggests visible online players. Offline names need
to be in Paper's local cache. Use a full player UUID if the name isn't cached on this server.

## Configuration

The addon creates `config.yml` in `plugins/ReliveStrikePractice/`
on first startup. The defaults record all six supported match types. To skip bot matches,
set both `modes.bot-duel` and `modes.party-vs-bots` to `false`.

Run **`/relivestrike reload`** from the console or with `relivestrike.reload` (operators by default).
New matches use the updated settings. Matches already starting or in progress keep their original
settings. If a reload fails, correct the reported error and reload again. The last working settings
stay active. The main plugin's `/relive reload` is separate.

- Choose `NORMAL` or `FULL` in `recording.profile`. Set `recording.max-minutes` and
  `recording.max-games` to limit duration and simultaneous matches.
- Disable `arena-center` to let Relive choose the starting view. Set `spectator-tag` to
  `""` to keep recorded nametags while spectating.
- The `timeline` switches control individual markers. Anticheat flags always require
  `relive.anticheat.view`. Disabling them leaves separate anticheat recordings unchanged.
- Disable `replay-button` to hide the post-match chat message and keep the replay browser.

## Messages and replay browser

Edit `languages/en_US.yml` in `plugins/ReliveStrikePractice/`.
Use MiniMessage colors and closing tags. To translate the addon, copy the file to
`languages/fr_FR.yml` and set `language: fr_FR` in the addon's config. Missing keys use English.
Set a chat message to `""` to hide it. This keeps access restrictions in place.

- **Match links**. Customize `saved.message`, `saved.button` and `saved.hover`. Keep `<button>`
  in the message to include the clickable replay link. The addon supplies the command.
- **Menus**. Edit `browser.title` for personal and staff views. Change `browser.match.name`
  and reorder `browser.match.lore` to choose which stats appear. Use `[]` for no lore.
  For example, `<gold><kit></gold> <gray>• <duration></gray>` shows the kit and length.
- **Size and icons**. In the addon's `config.yml`, set `browser.rows` to 2 through 6.
  The bottom row holds navigation. Change `browser.icons` to choose items for results and buttons.
  Existing installations can copy the `browser` section into their config.

Run `/relivestrike reload` and reopen the menu. Open menus keep their original layout until closed.

## Recording and access

While the addon is enabled, players in a StrikePractice party, queue or fight cannot enter any Relive replay.
Party leaders and members must leave the party or disband it first, even in the lobby.
This includes operators, direct `/relive play` commands and playback requested by other plugins.
The addon checks the viewer's status again just before teleporting them. A denied request leaves
their party, queue or fight intact.

During playback, use `/relive stop` before creating or joining a party or entering a queue.
Relive blocks party and queue commands during playback. The addon also cancels StrikePractice
party join events. StrikePractice 4.1.0 has no cancellable queue entry event, so delayed menus
and plugins that enqueue players directly can bypass the command restriction.

By default the addon starts one NORMAL area recording per active match. After the final hit, it keeps
recording the arena for StrikePractice's `wait-before-teleport` delay (in seconds) so you can
see the death and its aftermath. The match-end marker stays at the result. Set
`recording.include-teleport-delay` to `false` to skip that footage without changing when players teleport.
The addon can still wait up to ten ticks for Elo updates. Rounds share a recording.
The addon waits up to ten seconds for arena assignment and active fighters.
The defaults are one hour per recording and 256 tracked games. Each match supports up to
26 human participants. Oversized rosters are skipped with a warning.
Relive's own capacity limits still apply.

The recording covers the inclusive chunks containing the two corners. **Keep unrelated
games and private builds out of those chunks.** Players and objects in the area may be visible
even when they are outside the exact block boundaries.

The addon stores the match title, kit, arena, names and original participant UUIDs in
Relive's indexed metadata. It checks membership again at selection. Observing the match
does not grant access. The chat button runs `/myreplays watch <id>`. Forwarding it cannot grant access.
Personal results live in a custom track in the recording. The menu loads uncached results in the
background, so they can take longer to appear on remote storage. Use authenticated
player identities and trust only servers and plugins authorized to write shared recordings.
Ordinary Relive recordings and historical StrikePractice replays have no membership tags and stay out of the menu.

Relive handles storage, retention and deletion. A MongoDB recording becomes searchable after upload.
Only disable StrikePractice's separate recording feature if you no longer need its own replay files.
