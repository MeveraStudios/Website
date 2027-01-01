---
title: Storage and retention
description: Choose local or shared storage and safely manage expired recordings.
order: 5
---

# Storage and retention

## Local storage

Relive stores completed `.relive` files in `plugins/Relive/sessions/` by default. To move a replay to another server, copy the completed file into the receiving server's configured folder while it is stopped. Start the server and check `/relive list`. Never point multiple servers at one writable folder.

## Retention periods

```yaml
retention-days:
  normal: 30
  full: 7
  anticheat: 14
```

Recordings started by anticheat flags have their own cleanup schedule. New installs make them eligible for cleanup after
14 days.
On existing servers, add `anticheat: 14` under `retention-days` in `config.yml` and run `/relive retention reload`.
Use `/relive retention ANTICHEAT` to preview them. Older unmarked recordings and manual recordings that receive
flags follow their original profile. Set any retention value to `0` to keep that group indefinitely.

LOCAL cleanup is manual. Run `/relive retention NORMAL` to preview expired recordings, or `/relive delete <uuid>` to
preview a single deletion. Review the selection before running `/relive confirm <token>` from the same account within 60 seconds.

Confirmed deletions move files to recoverable trash. Use `/relive trash` to browse it and `/relive restore <uuid>` to
recover a recording. **Confirming `/relive purge <uuid>` permanently removes a trashed file.**

## Shared MongoDB storage

Use the following configuration on each server. Set `RELIVE_MONGODB_URI` in the server environment before startup, and give each server its own name in place of `practice-1`.

```yaml
storage:
  type: MONGODB
  mongodb:
    database: relive
    server: practice-1
```

Set `storage.type` to `MONGODB`, supply `storage.mongodb.uri` (or the environment
variable `RELIVE_MONGODB_URI`), and use the same `storage.mongodb.database` on each
server. Give each server a distinct `storage.mongodb.server` name. Restart Paper to apply the change. Existing local
recordings stay on their original server.

Once a recording finishes uploading, staff can find and play it on any connected server.
Relive retries failed uploads. Back up both the database and `plugins/Relive/mongo-staging`,
which holds recordings waiting to upload.

:::warning{label="Automatic deletion"}
**MongoDB automatically deletes expired recordings, including those in the trash.** Retention starts when the recording is created. Set a group to `0` days to keep its recordings indefinitely. Changes apply to future uploads.
:::

## Backups and interrupted writes

See [recovery steps](./Diagnostics) before moving unfinished files.
