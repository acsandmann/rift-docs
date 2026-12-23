---
title: Integrations
description: Find status bars, companion tools, and client libraries for Rift, or connect your own scripts.
---

To show the current workspace in the menu bar, start with **Rift Settings > Menu Bar**. For a custom status bar or a script that responds to window changes, use the tools below.

## Status bars

- [StableBar](https://stablebar.app) has a built-in Rift widget for viewing and switching workspaces per display, focusing windows, and dragging windows between workspaces on the same display.
- [SketchyBar](https://github.com/FelixKratz/SketchyBar) can show Rift workspaces through custom scripts. See the [event subscription example](#subscribe-to-events) below.

## Companion tools

These tools are installed separately and run alongside Rift.

| Project | What it does |
| --- | --- |
| [Rift App Indicator](https://github.com/Chandraprakash-Darji/rift-companian) | Shows app icons grouped by workspace in the macOS menu bar |
| [riftborders](https://github.com/acsandmann/riftborders) | Draws configurable borders around focused and unfocused windows |
| [rift-container-highlighter](https://github.com/ubuntudroid/rift-container-highlighter) | Outlines nested window groups so you can see what a group command will affect |
| [rift-pip](https://github.com/acsandmann/rift-pip) | Mirrors the focused window in picture-in-picture |
| [rift-scratchpad](https://github.com/rojnwa/rift-scratchpad) | Adds i3-style scratchpads |
| [stackline](https://github.com/acsandmann/stackline) | Shows indicators for window stacks |

## Query and control Rift

Use `rift-cli` from Terminal or scripts. First list your workspaces. If you have at least three, the second command switches to the third. Workspace numbers in Terminal start at zero.

```sh
rift-cli query workspaces
rift-cli execute workspace switch 2
```

See the [CLI reference](/reference/cli/) for all queries, commands, and options.

### Focus a particular window

If a script runs in Terminal, a command that acts on the focused window may affect Terminal itself. To target a particular browser window, ask Rift for its ID first.

1. Open the browser window on the same Space as Terminal.
2. Run `RIFT_CLI_PRETTY=1 rift-cli query windows` and find the window by its `title` and `app_name`.
3. Copy its `id`, including both `pid` and `idx`. Replace the sample numbers below with yours. Keep the single quotes so the shell passes the JSON as one argument.

```sh
rift-cli query window '{"pid":123,"idx":456}'
rift-cli execute window focus --window-id '{"pid":123,"idx":456}'
```

The first command lets you confirm the title. The second gives that window keyboard focus. Query again if you close and reopen the window.

| When you need to… | Use this value |
| --- | --- |
| Focus or inspect a specific window | The complete `id` object from `query windows` |
| Send a window to another workspace with `workspace move-window` | The workspace’s `index` followed by the window’s numeric `id.idx` |
| Identify an app in an [app rule](/guides/app-rules/) | The app’s `bundle_id` as the rule’s `app_id` |
| Select a display in a query | The UUID from `query displays` with `--display` |

### Subscribe to events

To see an event before writing a script, run `rift-cli subscribe mach workspace_changed` and switch workspaces. Return to Terminal and press Control–C to stop listening.

`rift-cli subscribe cli` runs a command when an event occurs. The event JSON is passed as the final argument and in `RIFT_EVENT_JSON`. Other environment variables depend on the event.

If your SketchyBar configuration handles an event named `rift_workspace_changed`, send it updates with this command.

```sh
rift-cli subscribe cli \
  --event workspace_changed \
  --command sh \
  --args -c \
  --args 'sketchybar --trigger rift_workspace_changed RIFT_WORKSPACE_NAME="$RIFT_WORKSPACE_NAME" RIFT_WORKSPACE_ID="$RIFT_WORKSPACE_ID"'
```

Repeat `--args` for each argument. To start the subscription with Rift, add the command to `settings.run_on_start` and restart the service. See [Commands and startup](/reference/configuration/commands/).

## Client libraries

- [rift-client](https://github.com/acsandmann/rift/tree/main/crates/rift-client) is the typed Rust client.
- [rift.lua](https://github.com/acsandmann/rift.lua) is the low-level Lua client.
- [riftapi](https://github.com/pyrorhythm/riftapi) provides higher-level Lua helpers for workspaces, windows, layouts, displays, and events. A [community fork](https://github.com/zacharyeller13/riftapi) is also available.

## Suggest a project

Open an [issue](https://github.com/acsandmann/rift-docs/issues) with the project URL, its purpose, supported Rift version, and installation requirements.
