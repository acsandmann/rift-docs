---
title: "Keyboard Window Management on macOS: A Practical Starting Point"
description: Learn a small set of Rift shortcuts for focusing, moving, and floating Mac windows.
date: 2026-11-27
excerpt: Start with a few keyboard shortcuts for navigating and arranging windows, then customize them when you know what you need.
tags: [Guides, Keyboard]
---

You do not need to memorize a huge keymap to benefit from keyboard window management. Start by learning how to activate tiling and move focus, then add the commands you reach for most often.

## Start with focus

After [installing Rift](/rift-docs/installation/), open two windows and press **Option + Z** to toggle tiling for the current Space. The default shortcuts **Option + H**, **J**, **K**, and **L** move focus left, down, up, and right. Keep the [quick start](/rift-docs/quick-start/) nearby while you practice.

Focus changes which window receives your keyboard input. Moving a window is a separate action. Rift supports both, along with resizing, switching workspaces, and toggling floating windows.

## Change shortcuts deliberately

Open Rift’s Settings from its menu bar icon, or edit a TOML configuration. If you define a `[keys]` table in your config, it replaces the bundled keymap: include every shortcut you want to keep. The [window controls guide](/rift-docs/guides/window-management/#customize-keyboard-shortcuts) and [keybinding reference](/rift-docs/reference/configuration/keybindings/) explain the available options.

Pick shortcuts that do not conflict with macOS or your most-used apps. Add one or two at a time, use them for a few days, and adjust what feels awkward. If a shortcut does not work, the [troubleshooting guide](/rift-docs/guides/troubleshooting/) covers permission and shortcut issues.
