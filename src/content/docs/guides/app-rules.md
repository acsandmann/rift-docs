---
title: App rules
description: Automatically place, float, focus, or ignore windows.
---

Use a rule when you find yourself moving the same app each time it opens. For example, keep Calculator floating over your work or send Safari windows to a workspace named Web.

## Keep Calculator floating

1. Open [Rift Settings](/configuration/#open-settings) and choose **Rules**.
2. Click the Add button (+) and select Calculator.
3. Under **Window behavior**, set **Floating** to **Float** and confirm the rule.
4. Open a new Calculator window on a tiled workspace. You should be able to move it without rearranging the other windows.

To make the same change in your file, add this entry to `app_rules` under `[virtual_workspaces]`. Replace the empty list if you see `mode = "per_display"
app_rules = []`. Keep any existing entries. If this is your first `[virtual_workspaces]` table, include `mode = "per_display"` to keep separate workspace lists on each display.

```toml
[virtual_workspaces]
app_rules = [
  { app_id = "com.apple.Calculator", floating = true },
]
```

## Rule matching

Each rule describes which windows to match and what to do with them. Every condition in a rule must match the same window. For example, this rule floats Terminal windows only when their title contains `ssh`.

```toml
[virtual_workspaces]
app_rules = [
  { app_id = "com.apple.Terminal", title_substring = "ssh", floating = true },
]
```

## Find the app ID

A bundle ID identifies an application, for example `com.apple.Terminal`. Run this in Terminal, replacing the path with the app you want:

```sh
mdls -name kMDItemCFBundleIdentifier -r /Applications/Safari.app
```

You can use `app_name` when you do not want to look up an ID, but `app_id` is less likely to change with renaming or localization.

## Match fields

- `app_id` matches the application bundle ID without regard to letter case.
- `app_name` performs a case-insensitive containment match in either direction: the rule can contain the app name, or the app name can contain the rule. Use `app_id` when you need an exact app match.
- `is_resizable = false` matches fixed-size windows.
- `title_substring` looks for text in the window title.
- `title_regex` matches a regular expression against the title.
- `ax_role` and `ax_subrole` match macOS Accessibility values, which can distinguish normal windows from dialogs and sheets.

Use `title_substring` for simple cases. Use `title_regex` when the title follows a pattern:

```toml
[virtual_workspaces]
app_rules = [
  { app_id = "com.example.Editor", title_regex = "^project-[0-9]+$", workspace = 1 },
]
```

Regular expressions are case-insensitive. A config reload rejects an invalid expression and reports the error. If an invalid rule reaches startup configuration, Rift skips that rule and writes a warning to its log.

### Matching window size

Comparison strings in `size.w` and `size.h` match the window’s initial dimensions in logical points, before Rift arranges it. Use `=`, `<`, `>`, `<=`, or `>=` with a positive number. Both conditions must match when both are present. A rule can match across apps by size alone. In Settings, use **Advanced matching**.

```toml
[virtual_workspaces]
app_rules = [
  { size = { w = "<50", h = "<50" }, floating = true },
  { app_id = "com.apple.Safari", size = { w = "<400", h = 500 }, floating = true },
]
```

The Safari rule matches by width and resizes the height to 500 points.

## Position a floating window

This example centers Calculator and requests a size of 420 by 680 points. The app may limit how far you can resize its window.

```toml
[virtual_workspaces]
app_rules = [
  { app_id = "com.apple.Calculator", floating = true, position = { x = 0.5, y = 0.5 }, size = { w = 420.0, h = 680.0 } },
]
```

## Choose what a rule does

- `workspace` sends the window to a workspace by name or by zero-based index. `0` is the first workspace.
- `floating = true` keeps the window out of the tiled layout.
- `position` uses normalized coordinates: `0.0, 0.0` is top-left and `1.0, 1.0` is bottom-right.
- For `size`, use `w` for width and `h` for height. A value above `1` sets a size in points. Use `"50%"` or `0.5` for half the available dimension. A value of `1` means 100%.
- `focus = true` focuses the window after applying the rule, switching workspaces if needed.
- `manage = false` tells Rift not to manage the window at all. `manage = true` overrides Rift's normal manageability checks for a visible window.

Rift applies position and resize actions once when the rule applies. `position` requires `floating = true`. Tiled windows resize after insertion. With `manage = false`, use size comparisons as conditions and omit workspace, floating, position, resize, and focus actions.

## When more than one rule matches

Rift can take different actions from different rules. Here, all Terminal windows go to the second workspace. A window whose title starts with `ssh ` also floats.

```toml
[virtual_workspaces]
app_rules = [
  { app_id = "com.apple.Terminal", workspace = 1, floating = false },
  { app_id = "com.apple.Terminal", title_regex = "^ssh ", floating = true },
]
```

The second rule has two conditions, so its `floating` value takes priority. It leaves `workspace` open, so Rift uses the destination from the first rule.

When two rules set the same placement option, check these in order.

1. The rule with more matching conditions has priority. Width and height comparisons each count once.
2. For a tie, a rule that identifies an app, title, Accessibility role, subrole, or window tags takes priority over one based only on size or resizability.
3. For a remaining tie, the earlier rule takes priority. Drag rules in **Settings > Rules** to reorder them.

If Rift resolves `manage` to `false`, it skips placement and focus. A rule that requests focus can bring a managed window forward even if a different rule supplies its workspace.

## Examples

### Send apps to named workspaces

Send Safari to Web and VS Code to Code. If your workspaces already have names, use those names in the rules.

```toml
[virtual_workspaces]
workspace_names = ["Main", "Code", "Web", "Chat"]

app_rules = [
  { app_id = "com.apple.Safari", workspace = "Web" },
  { app_id = "com.microsoft.VSCode", workspace = "Code" },
]
```

### Float dialogs but tile the rest

macOS reports window types through Accessibility roles and subroles. Replace `com.example.Editor` with the app’s bundle ID:

```toml
[virtual_workspaces]
app_rules = [
  { app_id = "com.example.Editor", ax_subrole = "AXDialog", floating = true },
  { app_id = "com.example.Editor", floating = false },
]
```

### Ignore an overlay

Replace `com.example.Overlay` with the overlay app’s bundle ID:

```toml
[virtual_workspaces]
app_rules = [
  { app_id = "com.example.Overlay", manage = false },
]
```

An unmanaged window is left out of Rift's tiling, floating, and workspace logic.

## When titles change

Some apps create a window before its final title is ready. If a title-based rule needs to react later, enable this:

```toml
[virtual_workspaces]
reapply_app_rules_on_title_change = true
```

This is off by default. On a title change, only matching title rules can send the window to a workspace or request focus.

## Test a rule

After editing, run `rift-cli execute config reload` and open a matching window. If it does not match, start with just `app_id`, then add conditions one at a time. Run `rift-cli query windows` to see the windows Rift knows about.

See the [app-rule reference](/reference/configuration/app-rules/) for all fields and accepted values.
