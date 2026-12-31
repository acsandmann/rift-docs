---
title: Two displays, one Mac
description: How Rift handles multiple monitors on macOS with Displays have separate Spaces, docking and undocking, per-display column widths, and horizontal mouse warp.
date: 2026-11-27
excerpt: Fullscreen on a second monitor, docking a MacBook cleanly, per-display column widths, and horizontal mouse warp in Rift.
tags: [Guides]
---

A lot of people plug a MacBook into an external monitor at a desk, unplug it to work on the couch, and plug it back in the next morning. That's usually where Mac tiling window managers start getting annoying, either because native fullscreen breaks on a second screen or because your laptop panel and a 40-inch ultrawide get stuck with the exact same column widths and gaps.

## Keep "Displays have separate Spaces" on

Before starting Rift, open **System Settings > Desktop & Dock**, look under **Mission Control**, and make sure **Displays have separate Spaces** is enabled (log out and back in if macOS prompts you).

Unlike AeroSpace, which usually recommends turning that setting off, Rift requires it and relies on it. Keeping it on means you can fullscreen a video, a Zoom call, or a Keynote deck on one monitor and keep tiling normally on the other without your second screen going black (and you keep the menu bar on secondary displays too). You can also press **Option–Z** per Space, leaving your built-in display untiled while your external monitor stays tiled.

## Per-display workspaces vs. shared global workspaces

Rift puts virtual workspaces inside each macOS Space, so switching workspaces swaps windows right away instead of playing macOS's slow Space-slide animation. Across monitors, you can choose between two modes in **Settings > Workspaces** (or under `[virtual_workspaces]` in `config.toml`).

In `per_display` mode (the default in the bundled config), every monitor has its own independent set of workspaces. Leave a call or reference docs open on your MacBook while you switch between four coding workspaces on your main monitor; changing one display never touches the other.

In `global` mode, all your monitors share one workspace list (like i3, Sway, or AeroSpace). Each workspace shows up on one monitor at a time, so pressing **Option–2** jumps focus straight to whichever display currently has workspace 2.

If you use `global` mode and dock/undock a laptop on a Thunderbolt dock every day, display rules in `workspace_rules` keep everything landing on the right screen. You can match monitors by name, UUID (`rift-cli query displays`), `builtin`, or direction (`left`, `right`, `top`, `bottom`):

```toml
[virtual_workspaces]
mode = "global"
default_workspace_count = 4
workspace_names = ["Main", "Code", "Web", "Chat"]

workspace_rules = [
  { workspace = "Code", layout = "master_stack", display = ["right", "builtin"] },
  { workspace = "Chat", layout = "scrolling", display = "builtin" },
]
```

At your desk, `Code` opens on the rightmost monitor in Master Stack while `Chat` stays on your laptop screen. Unplug your Thunderbolt cable and Rift moves `Code` over to `builtin` cleanly without losing windows, then restores your desk setup when you plug back in. People who dock and undock a MacBook all week tell me this alone is worth the switch.

## Moving focus, windows, and workspaces between screens

Rift has display commands you can run from `rift-cli` or bind to shortcuts in **Settings > Keyboard**:

```sh
# Focus the display to the right
rift-cli execute display focus --direction right
# Move the focused window to that display
rift-cli execute display move-window --direction right
# Move the whole workspace across
rift-cli execute display move-workspace --direction right
```

Replace `right` with `left`, `up`, `down`, `next`, `prev`, a zero-based display index, or a display UUID. In `global` mode, `move-workspace` moves that workspace itself onto the destination screen. In `per_display` mode, it moves the workspace's windows into the matching slot on the target monitor and activates it.

One neat trick if you use Rift's [Overview](/guides/overview/): you can also drag a window straight across the boundary between displays and drop it into a workspace on another monitor visually.

## Different column widths and gaps per display

A `0.7` scrolling column width feels great on a 14-inch laptop screen and way too big on a 32- or 40-inch monitor. Same with outer gaps. Rift lets you override both per display UUID:

```toml
[settings.layout.scrolling.per_display."11111111-2222-3333-4444-555555555555"]
column_width_ratio = 0.5
min_column_width_ratio = 0.25
max_column_width_ratio = 0.75
```

Grab your display UUIDs with `rift-cli query displays`, and do the same under `[settings.layout.gaps.per_display."<UUID>"]` if you want tighter gaps on your laptop panel than on your desk monitor.

## Hidden windows and horizontal mouse warp

macOS doesn't let apps fully hide inactive workspace windows, so Rift tucks off-workspace windows just outside the display edge with a single pixel still anchored on-screen. Rift checks bottom corners and side edges and picks whichever spot overlaps neighboring screens the least. If three monitors sit lined up flush along the bottom edge, a parked window from the middle monitor can occasionally peek onto a neighbor; staggering one screen slightly in **System Settings > Displays > Arrange** usually clears a clean corner right away. The [display arrangement diagrams](/guides/workspaces/#arrange-displays-in-macos) show the exact setups that work best.

In the [Scrolling layout](/layouts/scrolling/), off-screen columns have to be parked along the left and right edges (instead of a bottom corner) so revealing the next column slides smoothly from the side rather than jumping in diagonally. If your two monitors are physically side-by-side, stacking them vertically in macOS Display Settings stops off-screen scrolling columns from ever leaking onto the second screen. Normally that breaks moving your mouse left-to-right between monitors, which is why `horizontal_mouse_warp` exists:

```toml
[settings]
horizontal_mouse_warp = "top-to-bottom"
```

With that on, macOS sees stacked displays so off-screen columns stay completely out of sight, while your cursor (including while dragging a window) still crosses horizontally from the right edge of your left monitor straight onto your right monitor at the same height.

For the full list of display commands, workspace modes, and arrangement diagrams, see the [Workspaces and displays guide](/guides/workspaces/).
