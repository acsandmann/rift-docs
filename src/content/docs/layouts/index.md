---
title: Layouts
description: Choose how windows share a workspace and try a layout without editing your file.
---

Choose a layout for the way you work. You can keep an editor and Terminal side by side on one workspace and browse full-width documents on another.

## Choose a layout

| What you want to do | Layout | Name in Terminal and TOML |
| --- | --- | --- |
| Arrange windows in rows, columns, and groups | [Traditional](/layouts/traditional/) | `traditional` |
| Split one region at a time while leaving the others in place | [BSP](/layouts/bsp/) | `bsp` |
| Keep one main window beside smaller windows | [Master-stack](/layouts/master-stack/) | `master_stack` |
| Bring one overlapping window at a time to the front | [Stack](/layouts/stack/) | `stack` |
| Move through wide columns that extend beyond the display | [Scrolling](/layouts/scrolling/) | `scrolling` |
| Place and resize every window yourself | [Floating](/layouts/floating/) | `floating` |

## Try a layout

Open three windows on a Space with tiling enabled. In Terminal, run `rift-cli execute workspace set-layout scrolling`. Press **Option–H** or **Option–L** with the bundled shortcuts to move between columns.

To switch back to the bundled layout, run `rift-cli execute workspace set-layout traditional`. Once you’ve chosen a layout, [set it as the default or assign it to a workspace](/guides/layouts/).
