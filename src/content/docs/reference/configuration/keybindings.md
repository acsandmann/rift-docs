---
title: Keybindings
description: "Assign keyboard shortcuts to Rift commands in the `[keys]` table."
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

<!--
GENERATED FILE. Do not edit directly.
Generated from Rift v0.8.10-9-gf1108e66.
-->

Assign keyboard shortcuts to Rift commands in the `[keys]` table.

Your `[keys]` table replaces the bundled keymap. An empty table registers no shortcuts. Add named keymaps with [binding modes](/rift-docs/reference/configuration/binding-modes/).

:::note[Examples are config fragments]
Edit matching tables in your existing config; do not repeat their headers. Keep your `[keys]` shortcuts. For a complete file, start with [Quick start](/rift-docs/quick-start/).
:::

<p class="apple-label">Example</p>

```toml
[keys]
"Alt + Z" = "toggle_space_activated"
"Alt + H" = { move_focus = "left" }
"Alt + Shift + H" = { move_node = "left" }
"Alt + 1" = { switch_to_workspace = 0 }
"Alt + Shift + Space" = "toggle_window_floating"
```

Simple commands are quoted strings. Commands that need a direction, workspace, amount, or other option use an inline table. See [Keybindings](/rift-docs/guides/window-management/#customize-keyboard-shortcuts) for more commands.

## Command names

Use the quoted TOML values in `[keys]` or in a binding mode. The CLI column links to the corresponding `rift-cli execute` commands.

| TOML value | Action | CLI command |
| --- | --- | --- |
| `"toggle_focus_floating"` | Switch focus between floating and tiled windows | [`layout toggle-focus-float`](/rift-docs/reference/cli/execute/layout/#toggle-focus-float) |
| `"toggle_fullscreen_within_gaps"` | Toggle fullscreen while respecting the configured outer gaps | [`window toggle-fullscreen-within-gaps`](/rift-docs/reference/cli/execute/window/#toggle-fullscreen-within-gaps) |
| `"switch_to_last_workspace"` | Switch to the previously active workspace | [`workspace last`](/rift-docs/reference/cli/execute/workspace/#last) |
| `"save_and_exit"` | Save the current layout to the master file and exit Rift | [`save-and-exit`](/rift-docs/reference/cli/execute/other/#save-and-exit) |
| `"serialize"` | Print Rift's serialized runtime state | [`serialize`](/rift-docs/reference/cli/execute/other/#serialize) |
| `"debug"` | Print the layout tree for debugging | [`debug`](/rift-docs/reference/cli/execute/other/#debug) |

## Run a program with `exec`

Bind `exec` with an inline table. Rift splits the string form on spaces and launches the program directly. Use the array form to keep arguments containing spaces together. To use shell features such as pipes or variable expansion, pass the shell, `-c`, and the script as separate array items.

```toml
[keys]
"Ctrl + Alt + T" = { exec = "/usr/bin/open -a Terminal" }
"Ctrl + Alt + M" = { exec = ["/usr/bin/open", "-a", "Activity Monitor"] }
```

## See also

<ul class="apple-topics">
<li><a href="/rift-docs/guides/window-management/#customize-keyboard-shortcuts">Keybindings guide</a></li>
<li><a href="/rift-docs/reference/configuration/binding-modes/">Binding modes</a></li>
<li><a href="/rift-docs/reference/configuration/modifiers/">Modifier combinations</a></li>
<li><a href="/rift-docs/reference/configuration/commands/">Commands and startup</a></li>
</ul>
