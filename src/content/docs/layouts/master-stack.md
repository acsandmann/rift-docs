---
title: Master-stack layout
description: Keep a primary window beside a supporting group.
---

Master-stack divides the tiled area into two parts. With multiple windows and the default settings, one occupies the left 60% and the others share the right side. The supporting “stack” is tiled; it does not overlap like the separate Stack layout.

For example, keep an editor in the main area and terminals beside it. If you do not need a fixed main area, try [BSP](/layouts/bsp/).

## Try it on this workspace

Run `rift-cli execute workspace set-layout master_stack` in Terminal. Open three windows. With the bundled settings, the newest window takes the main area. To keep an editor there while you open more windows, use the configuration below and open the editor first.

## Set it up

To use this layout by default, edit the matching sections in your [configuration file](/configuration/).

```toml
[settings.layout]
mode = "master_stack"

[settings.layout.master_stack]
master_ratio = 0.6
master_count = 1
master_side = "left"
new_window_placement = "stack"
```

To bring a supporting window into the main area, focus it and use the `promote_to_master` command in a [shortcut](/guides/window-management/#customize-keyboard-shortcuts).

## Choose where new windows go

The default `new_window_placement` is `master`. A new window enters the master area, and an existing window moves to the stack to maintain `master_count`.

| Value | When the master area is full |
| --- | --- |
| `master` | Put the new window in the master area and move an existing one to the stack |
| `stack` | Put the new window in the supporting area |
| `focused` | Insert into the area containing the focused window, then maintain the master count |

## Adjust the proportions

`master_ratio` accepts `0.05` through `0.95`. With the master on the left or right, it controls width; with the master on the top or bottom, it controls height. `master_count` must be at least `1`.

For the full set of controls, including how windows are divided inside each area, see the [layout reference](/reference/configuration/layouts/).
