---
title: Stack layout
description: Keep a group of overlapping windows large.
---

Stack overlaps windows, leaving an edge of each visible. Focus a window to bring it forward. Unlike tiled panes, each window can use most of the available space.

It is useful for a few related documents or terminals when you only need to read one at a time.

## Try it on this workspace

Run `rift-cli execute workspace set-layout stack` in Terminal. Open two documents and click an exposed edge or a stack tab to bring the document forward. If too little of each document is visible, increase the offset below.

## Set it up

To use this layout by default, edit the matching sections in your [configuration file](/configuration/).

```toml
[settings.layout]
mode = "stack"

[settings.layout.stack]
stack_offset = 40.0
default_orientation = "perpendicular"
```

`stack_offset` is the spacing between successive windows along the stack’s axis, in points. A larger offset exposes more of each background window but leaves less room for its contents. `0` makes the windows overlap completely.

## Choose a stack direction

| Value | Stack direction |
| --- | --- |
| `perpendicular` | Across the parent layout’s axis; the default |
| `same` | Along the parent layout’s axis |
| `horizontal` | Force a horizontal stack |
| `vertical` | Force a vertical stack |

Rift shows tabs beside stacked windows by default. To adjust or turn off the tabs, see the [UI reference](/reference/configuration/ui/).

The supporting area in [Master-stack](/layouts/master-stack/) is a different arrangement: its windows are tiled rather than overlapped.
