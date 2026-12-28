---
title: Keyboard shortcuts
description: Look up every shortcut that comes with Rift and create a keyboard mode for resizing.
---

These shortcuts come with Rift. If you’ve changed them, open [Rift Settings](/configuration/#open-settings) and choose **Keyboard** to see your own. In the configuration file, `Alt` means Option (⌥), `Ctrl` means Control (⌃), and `Meta` means Command (⌘).

Many commands don’t come with a shortcut. To add your own, see [every command](/reference/configuration/keybindings/).

## Get started

| Action | Press |
| --- | --- |
| Turn tiling on or off for this macOS Space | Option–Z |
| Open Terminal or bring it forward | Option–Return |

## Focus and move windows

Hold Option to change focus. Add Shift to move the selected window or group.

| Direction | Focus | Move |
| --- | --- | --- |
| Left | Option–H | Option–Shift–H |
| Down | Option–J | Option–Shift–J |
| Up | Option–K | Option–Shift–K |
| Right | Option–L | Option–Shift–L |

If focus changes as soon as you move the mouse, check **Mouse & Trackpad** in Settings. Focus can follow the pointer, and the pointer can also follow keyboard focus.

## Resize and float windows

| Action | Press |
| --- | --- |
| Grow the selection | Option–Shift–Equal (=) |
| Shrink the selection | Option–Shift–Minus (−) |
| Fill the workspace or restore the window | Option–F |
| Fill the workspace inside the outer gaps or restore the window | Option–Shift–F |
| Float a window or return it to the layout | Option–Shift–Space |
| Switch focus between floating and tiled windows | Control–Option–Shift–Space |

## Work with groups

Try these in [Traditional](/layouts/traditional/#work-with-groups) with three windows open.

| Action | Press |
| --- | --- |
| Join the selected window with a neighbor | Option–Shift–Arrow key toward the neighbor |
| Switch between horizontal and vertical arrangements | Option–Slash (/) |
| Stack or unstack the group | Option–Comma (,) |
| Separate joined windows | Control–Option–E |

## Switch workspaces

The first workspace uses **0**. To start at 1 instead, [change the number shortcuts](/guides/workspaces/#start-your-shortcuts-at-1).

| Action | Press |
| --- | --- |
| Go to the first, second, third, or fourth workspace | Option–0, 1, 2, or 3 |
| Send the focused window there | Option–Shift–0, 1, 2, or 3 |
| Return to the previous workspace | Option–Tab |

## Inspect or exit Rift

| Action | Press |
| --- | --- |
| Print the layout tree | Option–Shift–D |
| Print Rift’s serialized state | Control–Option–S |
| Save the master layout and exit Rift | Control–Option–Q |

When you run Rift as a service, [check the logs](/guides/troubleshooting/#find-the-logs) for diagnostic output. To stop the service, use `rift service stop`. To [save a layout](/guides/saved-layouts/) and keep working, use the [Rift menu](/configuration/#open-settings).

## Create a resize mode

A keyboard mode gives the same keys a different job for a while. Try this if you often resize several windows in a row.

In your [configuration file](/configuration/#add-examples-to-an-existing-file), add the Option–R line to your existing `[keys]` table. Keep your other shortcuts. Add the new table after the last shortcut. If Option–R already has a command, choose a free combination.

```toml
[keys]
"Alt + R" = { binding_mode = "resize" }

[binding_modes.resize]
"H" = { resize_window_shrink = "horizontal" }
"L" = { resize_window_grow = "horizontal" }
"K" = { resize_window_shrink = "vertical" }
"J" = { resize_window_grow = "vertical" }
"Escape" = { binding_mode = "default" }
```

1. Save the file and focus a tile with a neighbor beside it.
2. Press **Option–R**, then release both keys.
3. Tap **L** to grow the tile horizontally or **H** to shrink it. If there’s a tile above or below, try **J** and **K** to adjust the height.
4. Press **Escape** before you resume typing.

While the mode is active, its shortcuts replace your usual Rift shortcuts. Unbound keys go to the app. If you lose the exit shortcut, paste `rift-cli execute binding-mode default` into Terminal and press Return. Check the result with `rift-cli query binding-mode`.

See [Customize keyboard shortcuts](/guides/window-management/#customize-keyboard-shortcuts) to change a single command or [Binding modes](/reference/configuration/binding-modes/) for the configuration details.
