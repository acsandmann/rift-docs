---
title: Troubleshooting
description: Check the service, restore shortcuts, and find out why a window stays in place.
---

Start in Terminal with `rift-cli query displays`. If you see a list of displays, Rift is running. Skip to the issue that matches what you see.

## The terminal tool cannot connect

- If Terminal says **command not found**, run `command -v rift rift-cli`. If either path is missing, [check the installation](/installation/).
- If both tools are available, run `rift service restart`. If the service isn’t installed, run `rift service start`.
- If Rift stops again, [read the error log](#find-the-logs). Check **System Settings > Desktop & Dock > Mission Control** and turn on **Displays have separate Spaces**.

Run `rift-cli query displays` again before testing shortcuts.

## Windows are not being managed

1. Check that [Rift has permission to move windows](/installation/#give-rift-accessibility-access).
2. Open two ordinary, resizable windows on the same macOS desktop. Press **Option–Z** with the bundled shortcuts. If the windows still don’t move, press it again, since tiling may already have been on.
3. Run `rift-cli query workspace-layout`. If you’re using Floating, [try Traditional](/guides/layouts/).
4. If only one window stays in place, check **Settings > Rules** for a rule that floats it or excludes it from management.

## Keyboard shortcuts do nothing

Try `rift-cli execute space toggle-activated` once. If that changes tiling, check **Settings > Keyboard** for the activation shortcut. Check for conflicts with macOS shortcuts or another window manager.

Your `[keys]` table replaces all bundled shortcuts. Restore `"Alt + Z" = "toggle_space_activated"` under `[keys]` if it’s missing. If you use [binding modes](/reference/configuration/binding-modes/), run `rift-cli execute binding-mode default` to return to your main shortcuts.

## A config change fails to reload

Run `rift-cli execute config reload`. Rift keeps the previous settings if the new file fails validation.

- Check the file path. Rift normally reads `~/.config/rift/config.toml`. If you launched it with `--config`, edit that file.
- For a duplicate key or table, [merge the example into the existing section](/configuration/#add-examples-to-an-existing-file). Check for an empty `app_rules = []` above a new rule.
- For an unknown field or invalid value, check the [configuration reference](/reference/configuration/). Fix the reported entry and reload again.

Use `rift-cli execute config get` to check the running values. The `rift --validate` option checks a saved layout snapshot.

## A window goes to the wrong workspace

Run `rift-cli query workspaces` and check the destination. Index `0` is the first workspace. Open a new window to test the rule. If more than one rule matches, [check which settings each supplies](/guides/app-rules/#when-more-than-one-rule-matches).

If part of a hidden window appears on another display, [check the display arrangement](/guides/workspaces/#arrange-displays-in-macos).

## Overview doesn’t open

Turn on **Enabled** in **Rift Settings > Overview** and restart Rift. Reloading the file alone won’t start Overview. Run `rift-cli execute mission-control show-all` to test it without a shortcut. If Overview opens but the windows have no previews, [check the preview setting and permission](/guides/overview/#turn-on-overview).

## Find the logs

The service writes errors to `/tmp/rift_$USER.err.log` and other output to `/tmp/rift_$USER.out.log`. To read the most recent errors, run this command.

```sh
tail -n 100 "/tmp/rift_$USER.err.log"
```

## More help

Use the [Rift issues](https://github.com/acsandmann/rift/issues) for bugs and the [Matrix room](https://matrix.to/#/#rift:matrix.org) for discussion and setup help. Include your macOS version, Rift version, layout, and the smallest config that reproduces the problem.

Review logs and configuration excerpts for private window titles, paths, and credentials before posting.
