---
title: Five shortcuts to start with
description: The five Rift shortcuts you actually need on day one, how the rest follow one simple rule, and how to change keys in Settings.
date: 2026-11-27
excerpt: Rift comes with more than thirty shortcuts, and you only need five of them on day one.
tags: [Guides]
---

Rift comes with more than thirty default shortcuts, which looks like a lot until you realize almost all of them follow one rule. On day one, five shortcuts are plenty, and all five start with **Option**.

One quick heads-up first: Rift starts with Spaces disabled by default so it doesn't rearrange your desktop by surprise when you first launch it. Press **Option–Z** to turn tiling on for the Space you're on (once you're used to it, you can set `default_disable = false` under `[settings]` so Spaces start tiled automatically).

| Press | What happens |
| --- | --- |
| **Option–Z** | Turns tiling on or off for the current macOS Space. |
| **Option–H** | Moves focus to the window on the left. |
| **Option–L** | Moves focus to the window on the right. |
| **Option–Shift–H** | Moves the active window to the left. |
| **Option–Shift–Space** | Floats the active window above the layout, or puts it back. |

With just those five, you can turn tiling on, jump between your editor and browser, swap their sides, and float a dialog or calculator out of the way.

## How the rest of the defaults work

Directions live on **H**, **J**, **K**, and **L** (left, down, up, right). If you've used Vim, i3, or AeroSpace, your fingers already know the row; if not, it takes about two days before you stop thinking about it.

The modifier rule stays the same everywhere: **Option** moves your focus (or switches workspaces), and **Option–Shift** takes the active window with you.

So **Option–J** and **Option–K** move focus down and up, while **Option–Shift–L** shifts the active window right. Workspaces work the exact same way: **Option–0** through **Option–3** switch between your first four virtual workspaces, and **Option–Shift–1** sends the focused window to workspace 1 while you stay where you are. Rift counts workspaces from zero in config files and CLI commands. If you'd rather start on **Option–1**, you can rebind them in Settings in ten seconds or copy the snippet in the [workspaces guide](/guides/workspaces/#start-your-shortcuts-at-1).

## A few more worth picking up on day two

Once the first five feel automatic, a few more defaults come up constantly. **Option–Tab** bounces back to the workspace you just left, which makes checking Slack or docs and jumping right back to your editor one keypress. **Option–F** expands the focused window to fill the workspace (press it again to drop back into the layout), and **Option–Shift–F** does the same while keeping your outer gaps visible. **Option–Shift–Equal** and **Option–Shift–Minus** grow and shrink the active window.

If you float windows often, **Control–Option–Shift–Space** toggles focus between tiled and floating windows and brings floated windows on that workspace back to the front (macOS won't let apps pin floated windows permanently above tiled ones without disabling SIP, so that shortcut saves you from digging behind a tiled browser).

And if your hand is already on your trackpad or mouse, you don't have to reach back for the keyboard. Hold **Fn** and left-drag anywhere inside a window to move it, or right-drag to resize from the nearest edges. Dragging a tile's title bar onto another tile shows a drop preview so you can swap or split visually.

## Optional: a Vim-style resize mode

If you resize panes a lot, pressing **Option–Shift–Equal** over and over gets annoying. Rift supports binding modes, so one shortcut can switch your keyboard into single-key resizing until you hit **Escape**.

Add a trigger to `[keys]` and put `[binding_modes.resize]` below `[keys]` in `~/.config/rift/config.toml`. Keep in mind that a custom `[keys]` table replaces the bundled shortcuts, so keep the ones you use (or run `rift-cli execute config save` first to write out the full default config before editing):

```toml
[keys]
"Alt + Z" = "toggle_space_activated"
"Alt + R" = { binding_mode = "resize" }

[binding_modes.resize]
"H" = { resize_window_shrink = "horizontal" }
"L" = { resize_window_grow = "horizontal" }
"K" = { resize_window_shrink = "vertical" }
"J" = { resize_window_grow = "vertical" }
"Escape" = { binding_mode = "default" }
```

Press **Option–R**, tap **H**, **J**, **K**, or **L** with one hand, and press **Escape** when you're done. If you use Rift's menu bar indicator, it shows the active mode right next to your workspace so you won't forget you're still in resize mode.

## Changing keys in Settings

You never have to fight a default shortcut that clashes with an app you already use, or with a non-US keyboard layout where **Option** types characters like `@` (Rift even lets you distinguish left and right modifiers in your config, so you can bind just the left Option key and leave the right one alone for typing symbols). Open `rift --settings` (or click the Rift menu bar icon and press **Command–Comma**), go to **Keyboard**, click a shortcut, and press whatever keys you want. Rift saves it to `config.toml` and hot-reloads right away.

The full list of defaults and commands lives in [Keyboard shortcuts](/guides/shortcuts/) and the [Keybindings reference](/reference/configuration/keybindings/).
