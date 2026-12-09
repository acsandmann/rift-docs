---
title: Plugins
description: Companion tools for Rift and macOS window management.
---

Companion tools are installed separately and run alongside Rift. Check each project’s requirements before installing or upgrading it.

## Window and workspace tools

| Project | What it does |
| --- | --- |
| [rift-container-highlighter](https://github.com/ubuntudroid/rift-container-highlighter) | Outlines nested window groups so you can see what a group command will affect |
| [Rift App Indicator](https://github.com/Chandraprakash-Darji/rift-companian) | Shows application icons grouped by workspace in the macOS menu bar |
| [rift-pip](https://github.com/acsandmann/rift-pip) | Mirrors the focused window in a picture-in-picture window |
| [stackline](https://github.com/acsandmann/stackline) | Shows an alternative style of indicator for window stacks |
| [rift-scratchpad](https://github.com/rojnwa/rift-scratchpad) | Use i3-style scratchpads in rift |

The highlighter is useful with Traditional and BSP, where the grouping is otherwise hard to see. Rift App Indicator’s repository is named `rift-companian`; its executable is `rift-app-indicator`.

## Window borders

[riftborders](https://github.com/acsandmann/riftborders) draws configurable borders around macOS windows. Use different colors for focused and unfocused windows, or make the inactive border transparent to highlight only the focused window. It runs alongside Rift as a standalone utility.

```sh
brew install acsandmann/tap/riftborders
brew services start acsandmann/tap/riftborders
```

Edit `~/.config/riftborders/config.toml` to change colors, width, and other options, then run `riftborders reload`. See the [riftborders configuration reference](https://github.com/acsandmann/riftborders#configuration).

## Libraries for scripts

- [rift.lua](https://github.com/acsandmann/rift.lua): Lua client for Rift’s IPC interface.
- [riftapi](https://github.com/zacharyeller13/riftapi): Lua helpers for workspaces, windows, layouts, displays, and events, built on `rift.lua`.

See [Integrations](/rift-docs/ecosystem/integrations/) to write your own scripts.

## Suggest a project

Open an [issue](https://github.com/acsandmann/rift-docs/issues) with the project URL, its purpose, supported Rift version, and installation requirements.
