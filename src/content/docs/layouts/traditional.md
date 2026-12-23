---
title: Traditional layout
description: Arrange windows in horizontal and vertical groups.
---

Traditional is Rift’s default layout. It arranges windows in horizontal and vertical groups. For example, you can keep an editor on the left and a terminal above a browser on the right.

Groups can contain other groups, giving you control over how the screen is divided. This structure will feel familiar if you have used i3 or Sway.

## Try it on this workspace

Run `rift-cli execute workspace set-layout traditional` in Terminal. Open three windows. With the bundled shortcuts, press **Option–Shift–Left Arrow** to join a window with its neighbor on the left. Press **Option–Slash** to change orientation, or **Option–Control–E** to separate joined windows.

## Set it up

To use this layout by default, edit the matching sections in your [configuration file](/configuration/).

```toml
[settings.layout]
mode = "traditional"

[settings.layout.traditional]
equalize_nodes = true
```

New windows appear next to the current selection by default. `equalize_nodes = true` gives a newly inserted node the average sibling weight instead of splitting the selected node’s share. You can resize the windows afterward.

## Work with groups

A group lets you change part of the screen while the other windows stay in place. Try this with three tiles in a row. In this example, the editor stays on the left while you arrange the browser and Terminal on the right.

```text
Before joining                  After joining and changing orientation
┌────────┬─────────┬──────────┐    ┌────────┬────────────────────┐
│        │         │          │    │        │ Browser            │
│ Editor │ Browser │ Terminal │    │ Editor ├────────────────────┤
│        │         │          │    │        │ Terminal           │
└────────┴─────────┴──────────┘    └────────┴────────────────────┘
```

1. Focus the rightmost window. With the bundled shortcuts, press **Option–Shift–Left Arrow** to join it with the middle window. Rift selects the pair.
2. Press **Option–Slash** to turn the pair into a column. The editor stays beside the group.
3. Press **Option–Slash** again to put the pair side by side. To separate the windows, press **Control–Option–E**.

### Select a group from inside it

Think of the layout as a tree. A window is a leaf. The first group around it is its parent. Selecting the parent lets you move the entire group with the same keys you use for one window.

Add these shortcuts to your existing `[keys]` table. Keep your other shortcuts.

```toml
[keys]
"Alt + A" = "ascend"
"Alt + D" = "descend"
```

Click a window in the pair. Press **Option–A** to select the pair, then **Option–D** to go back inside. In a deeper layout, each press of **Option–A** selects the next group up. Run `rift-cli query layout` to inspect the tree.

## Choose where new windows go

To append new windows at the end of the tree, add this field to your existing `[settings.layout.traditional]` table:

```toml
[settings.layout.traditional]
window_insertion_point = "end_of_tree"
```

This overrides the layout-wide insertion setting only for Traditional. See the [layout reference](/reference/configuration/layouts/) for gaps and other shared options.

For a fixed primary area with supporting windows, try [Master-stack](/layouts/master-stack/).
