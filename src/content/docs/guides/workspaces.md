---
title: Workspaces and displays
description: Organize windows into workspaces and use Rift across displays.
---

Keep your editor and Terminal together and give your browser a workspace of its own. When you switch workspaces, Rift shows one group of windows and moves the others out of view. Your macOS desktop stays the same.

## Switch and move windows

Try this with the bundled shortcuts on a [Space where Rift is active](/quick-start/#arrange-two-windows).

1. Press **Option–0** to go to the first workspace. Open a browser window.
2. Press **Option–Shift–1** to send the window to the second workspace. You stay on the first.
3. Press **Option–1** to see the browser again.
4. Press **Option–Tab** to return to the previous workspace.

The bundled number keys run from **0** to **3**. Rift counts from zero in configuration files and Terminal commands, so `1` means the second workspace even when the menu bar shows **2**.

To move the focused window and follow it in one step, run `rift-cli execute workspace move-window 1 --follow`. When you run this from Terminal, Terminal itself may be the focused window.

## Find a window across workspaces

[Open Overview](/guides/overview/) when you can’t remember where a window is. Use Up Arrow and Down Arrow to choose a workspace, then Left Arrow and Right Arrow to select a window. Press Return to switch to it.

## Name your workspaces

In [Rift Settings](/configuration/#open-settings), choose **Workspaces** and open a workspace to edit its name or layout. To make names visible in the menu bar, choose **Menu Bar** and use a name label.

To set the names in your file, edit the existing table. Keep your preferred `mode`.

```toml
[virtual_workspaces]
mode = "per_display"
default_workspace_count = 4
workspace_names = ["Main", "Code", "Web", "Chat"]
default_workspace = 0
```

Names follow the order of the workspaces. Here `Main` is the first workspace and `Code` is the second. Run `rift-cli query workspaces` to check the list.

## Start your shortcuts at 1

If you prefer **Option–1** for the first workspace, replace the corresponding entries in `[keys]`. Update the remaining number shortcuts to match. Keep your activation shortcut.

```toml
[keys]
"Alt + 1" = { switch_to_workspace = 0 }
"Alt + 2" = { switch_to_workspace = 1 }
"Alt + Shift + 1" = { move_window_to_workspace = 0 }
"Alt + Shift + 2" = { move_window_to_workspace = 1 }
```

## Give a workspace its own layout

To keep your editor large and browse the web in columns, set these rules under the names above. Replace `workspace_rules = []` if present. If you already have rules, add the two entries to the list.

```toml
[virtual_workspaces]
workspace_names = ["Main", "Code", "Web", "Chat"]
workspace_rules = [
  { workspace = "Code", layout = "master_stack" },
  { workspace = "Web", layout = "scrolling" },
]
```

Workspaces without a rule use the default layout in `[settings.layout].mode`. To send new app windows to a workspace, add an [app rule](/guides/app-rules/).

## Adjust navigation

In `[virtual_workspaces]`, `prevent_wrapping = true` stops next/previous navigation at the ends of the workspace list. `workspace_auto_back_and_forth = true` makes selecting the current workspace return to the previous one.

For trackpad navigation, see [Trackpad gestures](/guides/window-management/#trackpad-gestures). The [workspace reference](/reference/configuration/virtual-workspaces/) explains every setting.

## Multiple displays

Rift can manage windows on each connected display. Before starting Rift, turn on **Displays have separate Spaces** in macOS **System Settings > Desktop & Dock > Mission Control**. This macOS setting is separate from Rift’s workspace mode.

### Choose a workspace mode

In **Settings > Workspaces**, use **Displays have separate workspaces** to choose what happens when you switch workspaces.

| Setting | What happens |
| --- | --- |
| On (`per_display`) | Each display has its own list for each macOS Space. Switching workspaces on your MacBook leaves the external display as it was. |
| Off (`global`) | Your displays share one list. Selecting a workspace on another display moves focus to that display. |

The bundled configuration sets `per_display`. You also get separate lists if you omit the entire `[virtual_workspaces]` table. If you supply a `[virtual_workspaces]` table and omit `mode`, Rift uses `global`.

In global mode, each workspace appears on one display at a time. When you connect a display with no assigned workspace, Rift can create an empty one. Reconnecting a display can restore earlier placements. Rift keeps existing workspace numbers when you rearrange displays.

### Choose displays for workspaces

In global mode, you can give a workspace an ordered list of preferred displays. Rift uses the first available display that can host it. Edit the existing `Code` rule if you have one. You can keep its `layout` and add `display` to the same entry. The example below includes the layout and display in one rule.

```toml
[virtual_workspaces]
mode = "global"
default_workspace_count = 4
workspace_names = ["Main", "Code", "Web", "Chat"]

workspace_rules = [
  { workspace = "Code", layout = "master_stack", display = ["right", "builtin"] },
]
```

This prefers the rightmost display for `Code`, falling back to the built-in display. Preferences can use display UUIDs, display names, `builtin`, `left`, `right`, `top`, or `bottom`. Directional preferences refer to the display arrangement. Use a UUID when displays have the same name; find display information with `rift-cli query displays`. Display preferences in workspace rules apply only in global mode. A rule may also set a workspace's layout.

If a display disconnects, Rift can move its workspaces to an available display and restore their placement when the display returns. A display rule can provide a preferred fallback.

### Move between displays

Choose one command. Each uses the display to the right of the current one.

```sh
# Move focus
rift-cli execute display focus --direction right
# Move one window
rift-cli execute display move-window --direction right
# Move the workspace
rift-cli execute display move-workspace --direction right
```

In per-display mode, moving a workspace moves its windows into the destination display's workspace at the same position and activates it. In global mode, the workspace itself moves to the destination display. Display commands also accept an index or UUID; see the [display command reference](/reference/cli/execute/display/).

For trackpad gestures, place the pointer over the workspace you want to use. See [Trackpad gestures](/guides/window-management/#trackpad-gestures) for setup.

### Arrange displays in macOS

Open **System Settings > Displays > Arrange** to adjust the macOS arrangement. Rift moves windows from inactive workspaces just outside their display. It tries both bottom corners and side edges, choosing the position with the least overlap with other displays. When displays surround those positions, a parked window can still appear on another display. Leaving clear space around a display gives Rift more room to hide windows; the space needed depends on the window size.

The shaded rectangles below illustrate possible window positions at the bottom corners. Red positions overlap another display; green positions are clear in these examples. The small overlap at each anchor is exaggerated for visibility; Rift leaves one pixel on the original display. Window size and display alignment affect whether a position stays clear.

**Three displays:** When their bottom edges line up, both corners of the middle display overlap its neighbors. Raising the right display opens the middle display’s bottom-right corner.

![Three displays with aligned bottom edges: both bottom corners of the middle display overlap neighboring displays.](../../../assets/corners-three-bad.svg)

![Three displays with the right display raised: the middle display has a clear bottom-right corner.](../../../assets/corners-three-good.svg)

**Stacked displays:** Directly aligned displays can block both bottom corners of the upper display. Offset the lower display to open one of those corners.

![Two aligned stacked displays: both bottom corners of the upper display overlap the lower display.](../../../assets/corners-stacked-bad.svg)

![Two offset stacked displays: the upper display has a clear bottom-left corner.](../../../assets/corners-stacked-good.svg)

These examples are inspired by the [AeroSpace monitor arrangement diagrams](https://nikitabobko.github.io/AeroSpace/guide.html#_proper_monitor_arrangement). Rift also considers side placements, so a blocked bottom corner does not necessarily mean a window will appear on another display.

For the scrolling layout, a vertical stack is recommended; see [multiple displays with scrolling](/layouts/scrolling/#how-scrolling-works). The macOS arrangement can differ from your physical setup.
