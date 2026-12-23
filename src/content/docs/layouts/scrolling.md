---
title: Scrolling layout
description: Move between columns and choose how much of the display each one uses.
---

Scrolling arranges windows in a horizontal row of columns. The row can extend beyond the display, so you can keep many windows open without squeezing them all onto the screen.

Run `rift-cli execute workspace set-layout scrolling`. Open three windows and use **Option–H** and **Option–L** with the bundled shortcuts to move between columns.

## How scrolling works

A column can contain one window or several stacked vertically. Move focus left or right to bring another column into view; move up or down to select a window within a column.

:::caution[Multiple displays]
With Scrolling, arrange multiple displays in a vertical stack in macOS. Because macOS places all display coordinates in one shared space, side-by-side displays can allow off-screen columns to leak onto another display.
:::

## Configure scrolling

To start each column at 70% of the available width and center it when focused, edit these sections in your [configuration file](/configuration/).

```toml
[settings.layout]
mode = "scrolling"

[settings.layout.scrolling]
column_width_ratio = 0.7
preserve_window_sizes = false
alignment = "center"
focus_navigation_style = "anchored"
```

`column_width_ratio = 0.7` gives a column 70% of the tiling area’s width. `min_column_width_ratio` and `max_column_width_ratio` bound resizing.

`preserve_window_sizes = true` (the default) keeps each window's existing width when it enters a scrolling workspace, including at startup and after a workspace move. Widths outside the minimum and maximum column ratios are clamped. Set it to `false` to use the configured column width instead.

The default `niri` navigation scrolls only enough to reveal the focused column. Use `anchored` to place it consistently at `alignment`: `left`, `center`, or `right`.

## Gestures

To swipe between columns, [set up a scrolling gesture](/guides/window-management/#scroll-through-columns). You can enable them under `[settings.layout.scrolling.gestures]`. With `propagate_to_workspace_swipe = true`, swiping beyond the end of the strip can continue into the next or previous virtual workspace.

See the [Scrolling reference](/reference/configuration/scrolling/) for defaults, resizing limits, and gesture thresholds.

## Horizontal mouse warp

If your displays are physically side-by-side, horizontal mouse warp lets the pointer cross between them horizontally while keeping the vertical macOS arrangement recommended above.

```text
macOS arrangement:    Physical arrangement:
┌─────┐              ┌─────┐ ┌─────┐
│  A  │              │  A  │ │  B  │
└─────┘              └─────┘ └─────┘
┌─────┐
│  B  │
└─────┘
```

Add this under `[settings]` (not `[settings.layout.scrolling]`):

```toml
[settings]
horizontal_mouse_warp = "top-to-bottom"
```

With `top-to-bottom`, higher displays behave as being farther left: moving right through A’s edge enters B, and moving left through B’s edge returns to A. Use `bottom-to-top` to reverse that order. With more displays, the pointer crosses to the next logical neighbor; it does not wrap from the last display to the first.

Crossing also works while dragging. The pointer keeps its distance from the source display’s top edge, so crossing into a shorter display only works where the corresponding vertical position exists. This changes pointer crossing only; it does not change the macOS display arrangement.

The feature is disabled by default. Remove the setting to disable it again. See [`horizontal_mouse_warp`](/reference/configuration/general/#setting-settings-horizontal_mouse_warp) for the configuration reference.
