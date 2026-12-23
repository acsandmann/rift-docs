---
title: Floating layout
description: Arrange windows by hand on one workspace while keeping your other workspaces tiled.
---

Choose Floating for a workspace where you want to position every window yourself. For example, arrange a canvas and tool palettes around each other and leave them there as you open new windows.

## Try it on the current workspace

Run `rift-cli execute workspace set-layout floating`. Drag a window by its title bar, then open another window. Rift leaves the first window where you put it.

Switch to a tiled layout with `rift-cli execute workspace set-layout traditional`. To keep one workspace floating, choose **Workspaces** in [Rift Settings](/configuration/#open-settings), open the workspace, and select **Floating** for its layout.

## Use Floating by default

Set the mode in your existing configuration. Floating has no additional layout settings.

```toml
[settings.layout]
mode = "floating"
```

## Float just one window

On a tiled workspace, press **Option–Shift–Space** with the bundled shortcuts. The other windows stay tiled. Press the shortcut again to return the window to the layout. For an app that should always float, [add a rule](/guides/app-rules/).
