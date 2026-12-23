---
title: Windows and controls
description: Move and resize windows, customize shortcuts, and set up gestures.
---

Use the keyboard to move between windows, or drag a window to put it exactly where you want it. Start on a [Space with tiling turned on](/quick-start/#arrange-two-windows).

## Focus, move, and resize

Focus determines which window receives your typing. To read a document on the left, press **Option–H**. To put the current window on the left, press **Option–Shift–H**.

These are some of the [shortcuts that come with Rift](/guides/shortcuts/). If you use a custom configuration, check **Settings > Keyboard** for your shortcuts.

| Action | Shortcut |
| --- | --- |
| Focus left, down, up, or right | Option–H, J, K, or L |
| Move the selection left, down, up, or right | Option–Shift–H, J, K, or L |
| Grow or shrink the selection | Option–Shift–Equal or Option–Shift–Minus |
| Fill the workspace | Option–F |
| Fill the workspace and keep the outer gaps | Option–Shift–F |

Press the same full-screen shortcut again to return to the layout. In Traditional and BSP, run `rift-cli execute layout balance` to even out the splits after resizing.

## Float a utility window

Click a window and press **Option–Shift–Space**. Drag it by the title bar and resize it by an edge. The tiled windows use the space it leaves behind. Press the shortcut again to put it back.

To float the same app every time it opens, [create an app rule](/guides/app-rules/). To arrange every window in a workspace by hand, choose [Floating](/layouts/floating/).

## Drag tiled windows

Drag a window by its title bar over a second tile. Watch the preview before you release.

- Drop in the center to swap the two windows.
- Drop near an edge to place the window on that side.

With the bundled settings, you can also hold **Fn** and drag from inside a window with the primary mouse button. Use the secondary button to resize. [Change the modifier, preview, or drop action](/reference/configuration/drag-drop/).

## Customize keyboard shortcuts

Open [Rift Settings](/configuration/#open-settings) and choose **Keyboard**. Add a shortcut, choose a command, then record the key combination. To change an existing shortcut, select its recorder and press the new keys.

### Add a shortcut in the file

To grow a window horizontally with **Option–R**, add the last line below to your existing `[keys]` table. If you already use Option–R, edit that entry or choose another key.

```toml
[keys]
"Alt + Z" = "toggle_space_activated"
"Alt + R" = { resize_window_grow = "horizontal" }
```

Keep your other shortcuts, including the one that turns tiling on. A custom `[keys]` table replaces the bundled keymap.

`Alt` is Option on macOS and `Meta` is Command. Rift also accepts `Ctrl` or `Control`, `Shift`, and arrow names such as `Left` or `ArrowLeft`. Spacing around `+` is optional for ordinary shortcuts. Named modifier combinations require the form `main + H`, with spaces around `+`.

### Everyday commands

| Goal | Command value |
| --- | --- |
| Focus a neighboring window | `{ move_focus = "left" }` |
| Move the selected window or group | `{ move_node = "left" }` |
| Switch virtual workspace | `{ switch_to_workspace = 0 }` |
| Move a window to a workspace | `{ move_window_to_workspace = 0 }` |
| Toggle floating | `"toggle_window_floating"` |
| Fill the screen with the selection | `"toggle_fullscreen"` |
| Grow along the nearest useful split | `{ resize_window_grow = "smart" }` |
| Change the active workspace's layout | `{ set_workspace_layout = { mode = "scrolling" } }` |

Directions are `left`, `right`, `up`, or `down`. Workspace indexes are zero-based, so `0` is the first workspace.

### Reusable modifiers

Give a combination a name to update several shortcuts at once. This example uses Option–Control to change focus.

```toml
[modifier_combinations]
main = "Alt + Ctrl"

[keys]
"main + H" = { move_focus = "left" }
"main + L" = { move_focus = "right" }
```

### Apply and diagnose changes

With hot reload enabled, saving a valid config updates the keymap. To check for an error, reload the file in Terminal.

```sh
rift-cli execute config reload
```

If reload fails, check the reported command or shortcut. Rift keeps the previous configuration until the new one passes validation.

### Give the same keys a second job

[Create a resize mode](/guides/shortcuts/#create-a-resize-mode) to resize windows with single keys, then press Escape to return to your usual shortcuts.

### More commands

See the [keybinding reference](/reference/configuration/keybindings/) for TOML commands. The [bundled config](https://github.com/acsandmann/rift/blob/main/rift.default.toml) lists the starter shortcuts and includes more command examples. The [CLI reference](/reference/cli/) covers Terminal commands. Use TOML syntax in your file.

## Trackpad gestures

You can swipe on your trackpad to switch workspaces or move through columns in the Scrolling layout. Both gestures are off by default. Rift uses the layout under your pointer to decide which gesture to handle.

Add the settings you want to your config. If a table already exists, add the fields to that table instead of repeating its header.

### Swipe between workspaces

Use three fingers to switch workspaces, including empty ones.

```toml
[settings.gestures]
enabled = true
fingers = 3
skip_empty = false
```

Swipe left for the next workspace and right for the previous one. `skip_empty = false` lets you reach workspaces before moving windows into them; set it to `true` to skip workspaces with no windows.

### Scroll through columns

Use four fingers for columns so you can still switch workspaces with three. If both gestures use the same number of fingers, column scrolling takes priority on Scrolling workspaces.

```toml
[settings.layout.scrolling.gestures]
enabled = true
fingers = 4
```

Add `propagate_to_workspace_swipe = true` in this table to switch workspaces when you scroll past the end of the column strip.

### Change gesture behavior

- Reverse workspace swipes with `invert_horizontal_swipe` in `[settings.gestures]`, or column scrolling with `invert_horizontal` in the Scrolling gesture table.
- `distance_pct` measures finger travel on the trackpad, not movement across the display. Smaller values need less travel.
- Keep `[settings.gestures].consume_dock_swipe = true` to prevent macOS or the foreground app from also handling a gesture Rift consumes. This applies to both kinds of gesture.

See the [workspace gesture reference](/reference/configuration/gestures/) or [Scrolling reference](/reference/configuration/scrolling/) for thresholds and defaults.

### When a gesture does not work

Check that the Space is activated, the gesture settings for its layout are enabled, and the configured finger count matches your gesture. On multiple displays, place the pointer over the workspace you want to use.
