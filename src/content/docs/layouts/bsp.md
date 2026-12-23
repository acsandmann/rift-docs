---
title: BSP layout
description: Divide the screen into a tree of two-way splits.
---

BSP divides the screen into two regions, then divides those regions again as you add windows. Each region holds either a window or another split. There is no fixed primary window.

It works well when several windows should share the screen. They will not necessarily be the same size: their place in the split tree and any resizing both matter. BSP stands for binary space partitioning.

## Try it on this workspace

Run `rift-cli execute workspace set-layout bsp` in Terminal. Open two windows, click one of them, then open a third. With the usual insertion setting, the selected region splits again. Click a different region before you open the next window to choose where the split goes.

## Set it up

To use this layout by default, edit the matching sections in your [configuration file](/configuration/).

```toml
[settings.layout]
mode = "bsp"
```

Use directional focus and movement bindings to navigate the layout. The [window management guide](/guides/window-management/) explains those controls.

## Choose where new windows go

New windows are inserted next to the selection by default. To append them at the end of the tree instead:

```toml
[settings.layout.bsp]
window_insertion_point = "end_of_tree"
```

BSP uses the shared inner and outer [gap settings](/reference/configuration/layouts/). Its insertion setting overrides the layout-wide setting.

If you want one window to consistently receive more space, try [Master-stack](/layouts/master-stack/). For groups with more than two children, use [Traditional](/layouts/traditional/).
