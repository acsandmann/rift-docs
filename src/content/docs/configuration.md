---
title: Configuration
description: Configure Rift in Settings or edit its TOML file.
---

Use Settings to change a shortcut or try a new layout. Use the configuration file when you want to review several changes together or share your setup across Macs.

## Open Settings

Run this command in Terminal while Rift is running.

```sh
rift --settings
```

To open Settings from the menu bar instead, choose **Menu Bar** and turn on **Show menu bar indicator**. Click the indicator to open the Rift menu, then choose **Settings…**. The same menu turns tiling on and off, changes layouts, and restores saved ones.

Choose **Keyboard** to record a shortcut, **Mouse & Trackpad** to change how you move windows, or **Rules** to choose where apps open. Use the search field to find a setting by name.

## Create a configuration file

Rift uses `~/.config/rift/config.toml` unless you start it with `--config`. If the file already exists, [edit the matching sections](#add-examples-to-an-existing-file) and keep your other settings.

To start with all the shortcuts that come with your version of Rift, run this command **only if you don’t have a file yet**. It writes the running configuration to disk.

```sh
rift-cli execute config save
```

Or create the folder with `mkdir -p ~/.config/rift` and save this complete example as `config.toml` inside it. It gives windows a little breathing room and includes a small set of shortcuts.

:::caution[Keep the shortcuts you use]
Your `[keys]` table replaces the bundled keymap. This example includes activation, focus, movement, and floating. Add any other shortcuts you want to keep.
:::

```toml
[settings]
hot_reload = true

[settings.layout]
mode = "traditional"

[settings.layout.gaps.inner]
horizontal = 8.0
vertical = 8.0

[keys]
"Alt + Z" = "toggle_space_activated"
"Alt + H" = { move_focus = "left" }
"Alt + J" = { move_focus = "down" }
"Alt + K" = { move_focus = "up" }
"Alt + L" = { move_focus = "right" }
"Alt + Shift + H" = { move_node = "left" }
"Alt + Shift + J" = { move_node = "down" }
"Alt + Shift + K" = { move_node = "up" }
"Alt + Shift + L" = { move_node = "right" }
"Alt + Shift + Space" = "toggle_window_floating"
```

Run `rift-cli execute config reload`. With two windows tiled, look for a gap between them. Change both gap values to `16.0` and save again. With hot reload on, the gap should widen automatically.

## Where settings belong

| Section | What it controls |
| --- | --- |
| `[settings]` | Animation, focus, startup commands, and nested drag-and-drop, layout, gesture, and UI tables |
| `[settings.drag_drop]` | Modifier-assisted window movement and tiled-window drops with previews |
| `[settings.layout]` | The active layout and settings shared by layouts |
| `[keys]` | Keyboard shortcuts and their commands |
| `[virtual_workspaces]` | Workspace names, counts, app rules, and per-workspace layouts |
| `[modifier_combinations]` | Names for combinations of keys such as Option + Shift |

For field names, accepted values, and defaults, see the [configuration reference](/reference/configuration/).

## Add examples to an existing file

A TOML header applies to every setting below it until the next header. For example, put the default layout’s `mode` under `[settings.layout]`.

If an example uses a table you already have, edit that table instead of pasting a second copy of its header. Repeating `[settings.layout]` is a TOML error. Headers with double brackets, such as `[[virtual_workspaces.app_rules]]`, are different: each one adds an entry to a list.

`[settings.layout]` also creates its parent `[settings]` table, so files using it do not need a separate empty `[settings]` header. Leave out optional fields you do not need; TOML does not support `null`.

If you see `app_rules = []` or `workspace_rules = []`, replace the empty list before adding entries with double brackets. If the list already contains rules, add your rule inside the list or convert all its entries to double brackets. Mixing the two forms for the same list causes a TOML error.

## Understand the defaults

Without a file, Rift loads its [bundled configuration](https://github.com/acsandmann/rift/blob/main/rift.default.toml). A custom file needs `[settings]` and `[keys]`. Rift fills in missing settings using the defaults in the reference. These can differ from the values in the bundled file.

For example, the bundled file sets `mode = "per_display"` under `[virtual_workspaces]`. Leaving out the whole table also gives you separate lists. Adding the table without `mode` switches to `"global"`, even if you only added an app rule. [Choose a workspace mode](/guides/workspaces/#choose-a-workspace-mode) before moving your setup to a second display.

## Change settings from the CLI

Configuration commands apply to the running instance. Save explicitly to keep a change after restarting:

```sh
rift-cli execute config set-animate true
rift-cli execute config save
```

`save` writes to the active config path, including a path selected with `--config`. It preserves unrelated comments, formatting, table order, and source keybindings such as `comb1 + H`. New files start from the bundled config template. Writes replace the file atomically, so hot reload does not read a partially written config.

`rift-cli execute config get` shows the normalized runtime config. Modifier aliases and key names may be expanded there. Keep editing the original TOML file.

## Reload and troubleshoot

If a saved change does not apply, reload the file to check for an error:

```sh
rift-cli execute config reload
```

If reload fails, fix the reported field or value and try again. Rift keeps the running configuration until a replacement passes validation. See [Troubleshooting](/guides/troubleshooting/) if a valid change still has no effect.
