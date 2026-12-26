---
title: Find a window in Overview
description: See Rift workspaces together, move a window between them, and zoom in on a group.
---

When you remember what a window looks like but forget where you left it, open Overview. It shows the windows in your Rift workspaces. The desktops you see in macOS Mission Control are separate.

## Turn on Overview

1. Open [Rift Settings](/configuration/#open-settings), choose **Overview**, and turn on **Enabled**.
2. Choose **Keyboard**, click Add (+), select **Show all workspaces**, and record a shortcut. You can also open it from Terminal without a shortcut.
3. Restart Rift. If you use the background service, run `rift service restart`.

For a file-based setup, edit the matching sections below. Keep your other shortcuts. The example uses **Control–Option–M** and leaves previews off. Restart Rift after enabling Overview.

```toml
[settings.ui.mission_control]
enabled = true
window_previews = false
show_empty_workspaces = true
activate_on_hotkey_release = false

[keys]
"Alt + Ctrl + M" = "show_mission_control_all"
```

To see the contents of each window, turn on **Window previews**. Previews require Screen Recording access in macOS **System Settings > Privacy & Security**. You can use Overview with previews off.

## Find a window

Open two windows and send one to another [workspace](/guides/workspaces/). Press your Overview shortcut or run `rift-cli execute mission-control show-all`.

| To do this | Press |
| --- | --- |
| Select a workspace | Up Arrow or Down Arrow |
| Select a window | Left Arrow or Right Arrow |
| Cycle forward or backward | Tab or Shift–Tab |
| Switch to the selection | Return |
| Close Overview without activating the selection | Escape |

You can also click a window to switch to it. To zoom in on the selected workspace, press **F**.

## Move a window

Drag a window to another workspace in Overview. To use the keyboard, select the window and press your usual shortcut for sending it to a workspace. With the bundled shortcuts, **Option–Shift–1** sends it to the second workspace.

If the destination is empty and you can’t see it, turn on **Show empty workspaces** in Overview settings.

## Zoom in or out

Press **F** to fit the selected workspace or **Shift–F** to see all workspaces. Press **Equal (=)** to zoom in, **Minus (−)** to zoom out, or **0** to return to actual size.

To change these keys, choose **Overview** in Settings. A custom `[settings.ui.mission_control.keys]` table replaces the built-in zoom and fit shortcuts. See the [Overview settings](/reference/configuration/ui/#setting-settings-ui-mission_control-keys).

## If Overview closes too soon

Turn off **Switch windows when shortcut keys are released** to keep Overview open until you click a window or press Return. Reloading your configuration also closes an open Overview.
