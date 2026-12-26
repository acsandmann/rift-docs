---
title: Adjust layouts
description: Set a default layout, add gaps, and choose layouts by workspace.
---

Try a layout on one workspace before you use it everywhere. Open three windows on an active Space so you can see how Rift divides the screen.

## Try a layout now

Run `rift-cli query workspace-layout` to check the current layout. Then try Master Stack on the active workspace.

```sh
rift-cli execute workspace set-layout master_stack
```

One window takes the main area and the other two share the space beside it. To return to Traditional, run `rift-cli execute workspace set-layout traditional`. You can substitute any [layout name](/layouts/).

## Set the default layout

In [Rift Settings](/configuration/#open-settings), choose **Layouts** and change **Default layout**. This sets the layout for new workspaces without a layout rule.

To make the same choice in your file, update the existing `[settings.layout]` table. For this and the following examples, add only the fields you need and keep each table header once.

```toml
[settings.layout]
mode = "master_stack"
```

Save your config, then reload it if the change has not already applied:

```sh
rift-cli execute config reload
```

## Add space between windows

Outer gaps separate windows from display edges. Inner gaps separate neighboring windows. Start with eight points on each side. To keep more room for windows, reduce the outer gaps first.

```toml
[settings.layout.gaps.outer]
top = 8.0
left = 8.0
bottom = 8.0
right = 8.0

[settings.layout.gaps.inner]
horizontal = 8.0
vertical = 8.0
```

## Set a layout per workspace

In **Settings > Workspaces**, open a workspace and choose its layout. In your file, edit `workspace_rules`. This example uses Traditional for Code and Scrolling for Reading. Keep your existing workspace names and count if you already have them.

```toml
[virtual_workspaces]
default_workspace_count = 3
workspace_names = ["Main", "Code", "Reading"]
workspace_rules = [
  { workspace = "Code", layout = "traditional" },
  { workspace = "Reading", layout = "scrolling" },
]
```

Use a workspace name or a zero-based index. A workspace without a matching rule uses the default layout.

## Return to an arrangement

A layout choice tells Rift how to arrange new windows. To keep a particular arrangement of open windows, choose **Saved Layouts > Save Layout As…** in the [Rift menu](/configuration/#open-settings). See [Save and restore a layout](/guides/saved-layouts/) to bring it back later.

## Make the layout comfortable

- Windows too small: try Master Stack or Scrolling, or adjust `master_ratio` or `column_width_ratio` for those layouts.
- Windows too tightly packed: add inner and outer gaps.
- New windows appear in an unexpected place: check `window_insertion_point` and the layout-specific insertion setting.

The [configuration reference](/reference/configuration/layouts/) lists layout settings, defaults, and accepted values.
