---
title: Configuration reference
description: Find Rift settings, accepted values, defaults, and examples.
editUrl: false
---

<!-- GENERATED FILE. Do not edit directly. -->

Look up setting names, accepted values, and defaults. To get started, [create a configuration file](/configuration/#create-a-configuration-file).

Source version: `v0.9.4-3-g9c873a4f-dirty`. Newer settings may not exist in older releases.

:::caution[Keep your shortcuts]
A custom config must contain `[settings]` and `[keys]`. Omitted settings use defaults, but `[keys]` replaces the bundled keymap. An empty table registers no keyboard shortcuts.
:::

## Find a setting

<ul class="apple-topics">
<li><a href="/reference/configuration/general/">General</a><p>Animation, focus behavior, activation, hot reload</p></li>
<li><a href="/reference/configuration/drag-drop/">Drag and drop</a><p>Modifier-assisted movement and tiled-window drops</p></li>
<li><a href="/reference/configuration/layouts/">Layouts</a><p>Default layout, Floating, splits, stacks, and gaps</p></li>
<li><a href="/reference/configuration/scrolling/">Scrolling</a><p>Column widths, focus navigation, column gestures</p></li>
<li><a href="/reference/configuration/gestures/">Gestures</a><p>Trackpad workspace navigation</p></li>
<li><a href="/reference/configuration/ui/">User interface</a><p>Menu bar, stack indicators, Mission Control</p></li>
<li><a href="/reference/configuration/virtual-workspaces/">Virtual workspaces</a><p>Names, count, navigation, per-workspace layouts</p></li>
<li><a href="/reference/configuration/app-rules/">App rules</a><p>Match windows and control placement</p></li>
<li><a href="/reference/configuration/keybindings/">Keybindings</a><p>Keyboard shortcuts and command syntax</p></li>
<li><a href="/reference/configuration/binding-modes/">Binding modes</a><p>Named keymaps and mode transitions</p></li>
<li><a href="/reference/configuration/modifiers/">Modifiers</a><p>Reusable shortcut combinations</p></li>
<li><a href="/reference/configuration/commands/">Startup commands</a><p>Launch helpers and event subscriptions</p></li>
</ul>

## How to use this reference

1. Open the category that matches what you want to change.
2. Merge the example into the matching table in your config. Do not repeat an existing table header.
3. Change the value, save, and run `rift-cli execute config reload` if hot reload is disabled or the change does not appear.

## Read defaults and types

- Default applies when the containing table exists but the field is omitted. Notes explain exceptions when a whole table is omitted. The bundled config may set a different value.
- Not set means an optional field is omitted. Its description explains any inherited value. TOML has no `null`.
- Required means you must supply the field when using its containing table.
- Boolean means `true` or `false`, without quotes. Text values need quotes; lists use square brackets.

The [JSON Schema](/schema/rift-config.schema.json) supports editor autocomplete and checks names, types, and some bounds. Use config reload to also check shortcuts, commands, and relationships between settings.
