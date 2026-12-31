---
title: Messages and languages
description: Translate the interface and customize MiniMessage text.
order: 4
---

# Messages and languages

Edit `plugins/Relive/languages/en_US.yml` to customize messages, menus and hotbar text.
For another language, copy the file to `languages/fr_FR.yml`, translate it and set `language: fr_FR`
in `config.yml`. Run `/relive reload` to apply the change for everyone.

## MiniMessage examples and reload behavior

Active hotbars update immediately. Reopen any menus you already had open to see the new text.

Messages use [MiniMessage](https://docs.advntr.dev/minimessage/format.html), including
hex colors, gradients and hover text. Tags must be closed. Here is an example.

```yaml
prefix: '<gold>Relive</gold> <dark_gray>›</dark_gray> '
recording:
  ready: '<green>Your replay <id> is ready!</green>'
actions:
  play: '<aqua>Watch replay</aqua>'
```

Keep placeholders such as `<id>`, `<player>` and `<seconds>` in the message text. Relive adds clickable
actions automatically. Changing a button label leaves its command and confirmation steps intact.

Set a chat message to `""` to disable the whole line, including its prefix and buttons.
Set `prefix: ""` to hide only the prefix. Removing a key restores the English default.
If a reload fails, check the server log. Your previous language and controls stay active.

The [StrikePractice addon](../Integrations/StrikePractice) has a separate language file and reload command.
