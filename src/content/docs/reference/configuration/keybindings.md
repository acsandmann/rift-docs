---
title: Keybindings
description: "Assign keyboard shortcuts to Rift commands in the `[keys]` table."
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

<!-- GENERATED FILE. Do not edit directly. -->

Assign keyboard shortcuts to Rift commands in the `[keys]` table.

Your `[keys]` table replaces the bundled keymap. An empty table registers no shortcuts. Add named keymaps with [binding modes](/reference/configuration/binding-modes/).

:::note[Add this to your configuration]
Edit the matching section once and keep your other shortcuts. See [how to merge examples](/configuration/#add-examples-to-an-existing-file) or [start with a complete file](/configuration/#create-a-configuration-file).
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

Simple commands are quoted strings. Commands that need a direction, workspace, amount, or other option use an inline table. [Customize keyboard shortcuts](/guides/window-management/#customize-keyboard-shortcuts) shows how to add one.

## Run several commands at once

Put the commands in an array. Rift runs them in order.

```toml
[keys]
"Alt + Ctrl + 1" = [
  { move_window_to_workspace = 1 },
  { switch_to_workspace = 1 },
]
```

## Run a program with `exec`

Bind `exec` with an inline table. Rift splits the string form on spaces and launches the program directly. Use the array form to keep arguments containing spaces together. To use shell features such as pipes or variable expansion, pass the shell, `-c`, and the script as separate array items.

```toml
[keys]
"Ctrl + Alt + T" = { exec = "/usr/bin/open -a Terminal" }
"Ctrl + Alt + M" = { exec = ["/usr/bin/open", "-a", "Activity Monitor"] }
```

## macOS Spaces

<section class="apple-entry">

### `toggle_space_activated`

<p>Turn tiling on or off for the current macOS Space.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="KeyZ">Z</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;toggle_space_activated&quot;</code></pre>

</section>

<section class="apple-entry">

### `switch_space`

<p>Switch to the neighboring macOS Space.</p>
<pre class="apple-declaration"><code>{ switch_space = &quot;left&quot; }</code></pre>
<p class="apple-label">Possible values</p>
<ul class="apple-values"><li><code>left</code></li><li><code>right</code></li><li><code>up</code></li><li><code>down</code></li></ul>

</section>

## Focus

<section class="apple-entry">

### `move_focus`

<p>Focus the neighboring window.</p>
<dl class="apple-meta"><div><dt>left</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="KeyH">H</kbd></span></dd></div><div><dt>down</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="KeyJ">J</kbd></span></dd></div><div><dt>up</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="KeyK">K</kbd></span></dd></div><div><dt>right</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="KeyL">L</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>{ move_focus = &quot;left&quot; }</code></pre>

</section>

<section class="apple-entry">

### `next_window`

<p>Focus the next window, starting again after the last.</p>
<pre class="apple-declaration"><code>&quot;next_window&quot;</code></pre>

</section>

<section class="apple-entry">

### `prev_window`

<p>Focus the previous window, continuing from the last after the first.</p>
<pre class="apple-declaration"><code>&quot;prev_window&quot;</code></pre>

</section>

<section class="apple-entry">

### `cycle_workspace_windows`

<p>Go through every window by app name, including stacked and floating ones.</p>
<pre class="apple-declaration"><code>{ cycle_workspace_windows = { backwards = false } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>backwards</code></dt><dd><p>Go in reverse order.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

### `ascend`

<p>Select the group that contains the selection.</p>
<pre class="apple-declaration"><code>&quot;ascend&quot;</code></pre>

</section>

<section class="apple-entry">

### `descend`

<p>Select a window or group inside the selected group.</p>
<pre class="apple-declaration"><code>&quot;descend&quot;</code></pre>

</section>

<section class="apple-entry">

### `focus_window`

<p>Focus one window by ID.</p>
<pre class="apple-declaration"><code>{ focus_window = { window_id = { pid = 123, idx = 456 } } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>window_id</code></dt><dd><p>The Rift window ID, from <code>rift-cli query windows</code>.</p></dd></div>
<div><dt><code>window_server_id</code></dt><dd><p>The macOS window ID, if you know it.</p></dd></div>
</dl>

</section>

## Move windows

<section class="apple-entry">

### `move_node`

<p>Move the selected window or group.</p>
<dl class="apple-meta"><div><dt>left</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="KeyH">H</kbd></span></dd></div><div><dt>down</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="KeyJ">J</kbd></span></dd></div><div><dt>up</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="KeyK">K</kbd></span></dd></div><div><dt>right</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="KeyL">L</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>{ move_node = &quot;left&quot; }</code></pre>

</section>

<section class="apple-entry">

### `swap_windows`

<p>Swap two windows by ID. IDs change, so this suits scripts better than shortcuts.</p>
<pre class="apple-declaration"><code>{ swap_windows = [{ pid = 123, idx = 456 }, { pid = 123, idx = 456 }] }</code></pre>

</section>

## Workspaces

<section class="apple-entry">

### `switch_to_workspace`

<p>Go to a workspace by index or name. Indexes start at <code>0</code>.</p>
<dl class="apple-meta"><div><dt>0</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Digit0">0</kbd></span></dd></div><div><dt>1</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Digit1">1</kbd></span></dd></div><div><dt>2</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Digit2">2</kbd></span></dd></div><div><dt>3</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Digit3">3</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>{ switch_to_workspace = 0 }</code></pre>

</section>

<section class="apple-entry">

### `move_window_to_workspace`

<p>Send the window to a workspace by index or name, or to the next or previous one.</p>
<dl class="apple-meta"><div><dt>0</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="Digit0">0</kbd></span></dd></div><div><dt>1</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="Digit1">1</kbd></span></dd></div><div><dt>2</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="Digit2">2</kbd></span></dd></div><div><dt>3</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="Digit3">3</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>{ move_window_to_workspace = 0 }
{ move_window_to_workspace = &quot;next&quot; }
{ move_window_to_workspace = { workspace = 0, follow = true } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>workspace</code></dt><dd><p>A workspace index or name, <code>&quot;next&quot;</code>, or <code>&quot;prev&quot;</code>.</p></dd></div>
<div><dt><code>follow</code></dt><dd><p>Go to the workspace with the window.</p></dd></div>
<div><dt><code>window_id</code></dt><dd><p>The window to move. Rift moves the focused window if you leave this out.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

### `switch_to_last_workspace`

<p>Return to the workspace you used last.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Tab"><span class="sr-only">Tab</span></kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;switch_to_last_workspace&quot;</code></pre>

</section>

<section class="apple-entry">

### `next_workspace`

<p>Go to the next workspace. With <code>true</code>, skip empty ones.</p>
<pre class="apple-declaration"><code>&quot;next_workspace&quot;
{ next_workspace = true }</code></pre>

</section>

<section class="apple-entry">

### `prev_workspace`

<p>Go to the previous workspace. With <code>true</code>, skip empty ones.</p>
<pre class="apple-declaration"><code>&quot;prev_workspace&quot;
{ prev_workspace = true }</code></pre>

</section>

<section class="apple-entry">

### `create_workspace`

<p>Add a workspace.</p>
<pre class="apple-declaration"><code>&quot;create_workspace&quot;</code></pre>

</section>

<section class="apple-entry">

### `set_workspace_layout`

<p>Change the active workspace’s layout.</p>
<pre class="apple-declaration"><code>{ set_workspace_layout = { mode = &quot;scrolling&quot; } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>mode</code></dt><dd><p>The layout to use. Use <code>traditional</code>, <code>bsp</code>, <code>stack</code>, <code>master_stack</code>, <code>scrolling</code>, or <code>floating</code>.</p></dd></div>
<div><dt><code>workspace</code></dt><dd><p>A workspace index. Rift changes the active workspace if you leave this out.</p></dd></div>
</dl>

</section>

## Groups and stacks

<section class="apple-entry">

### `join_window`

<p>Group the selected window with its neighbor.</p>
<dl class="apple-meta"><div><dt>left</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="ArrowLeft"><span class="sr-only">Left Arrow</span></kbd></span></dd></div><div><dt>right</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="ArrowRight"><span class="sr-only">Right Arrow</span></kbd></span></dd></div><div><dt>up</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="ArrowUp"><span class="sr-only">Up Arrow</span></kbd></span></dd></div><div><dt>down</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="ArrowDown"><span class="sr-only">Down Arrow</span></kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>{ join_window = &quot;left&quot; }</code></pre>

</section>

<section class="apple-entry">

### `toggle_stack`

<p>Stack or unstack the selected group.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Comma"><span class="sr-only">Comma</span></kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;toggle_stack&quot;</code></pre>

</section>

<section class="apple-entry">

### `toggle_orientation`

<p>Switch the group between horizontal and vertical.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Slash"><span class="sr-only">Slash</span></kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;toggle_orientation&quot;</code></pre>

</section>

<section class="apple-entry">

### `unjoin_windows`

<p>Separate joined windows.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Control"><span class="sr-only">Control</span></kbd><span class="sr-only">–</span><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="KeyE">E</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;unjoin_windows&quot;</code></pre>

</section>

<section class="apple-entry">

### `consume_or_expel_window`

<p>Join the selected window with its neighbor, or separate it if it’s already joined.</p>
<pre class="apple-declaration"><code>{ consume_or_expel_window = &quot;left&quot; }</code></pre>
<p class="apple-label">Possible values</p>
<ul class="apple-values"><li><code>left</code></li><li><code>right</code></li><li><code>up</code></li><li><code>down</code></li></ul>

</section>

<section class="apple-entry">

### `move_stack_tab`

<p>Move one stack tab to another’s position, by window ID.</p>
<pre class="apple-declaration"><code>{ move_stack_tab = { window = { pid = 123, idx = 456 }, target = { pid = 123, idx = 456 } } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>window</code></dt><dd><p>The window whose tab moves.</p></dd></div>
<div><dt><code>target</code></dt><dd><p>The window whose position it takes.</p></dd></div>
</dl>

</section>

## Floating and fullscreen

<section class="apple-entry">

### `toggle_window_floating`

<p>Float a window or return it to the layout.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="Space"><span class="sr-only">Space</span></kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;toggle_window_floating&quot;
{ toggle_window_floating = { center = true, size = { w = 640, h = 480 } } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>center</code></dt><dd><p>Center the window as it floats.</p></dd></div>
<div><dt><code>size</code></dt><dd><p>A width and height in points, or <code>&quot;smart&quot;</code> to let Rift choose.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

### `toggle_fullscreen`

<p>Fill the screen with the window, or restore it.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="KeyF">F</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;toggle_fullscreen&quot;</code></pre>

</section>

<section class="apple-entry">

### `toggle_fullscreen_within_gaps`

<p>Fill the area inside the outer gaps, or restore the window.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="KeyF">F</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;toggle_fullscreen_within_gaps&quot;</code></pre>

</section>

<section class="apple-entry">

### `toggle_focus_floating`

<p>Switch focus between floating and tiled windows.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Control"><span class="sr-only">Control</span></kbd><span class="sr-only">–</span><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="Space"><span class="sr-only">Space</span></kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;toggle_focus_floating&quot;</code></pre>

</section>

<section class="apple-entry">

### `close_window`

<p>Close the focused window.</p>
<pre class="apple-declaration"><code>&quot;close_window&quot;
{ close_window = { window_server_id = 123 } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>window_server_id</code></dt><dd><p>The macOS window ID to close. Rift closes the focused window if you leave this out.</p></dd></div>
</dl>

</section>

## Resize

<section class="apple-entry">

### `resize_window_grow`

<p>Grow the window by 5%. Rift grows it horizontally unless you choose an axis. With <code>smart</code>, it picks the nearest split.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="Equal"><span class="sr-only">Equal</span></kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;resize_window_grow&quot;
{ resize_window_grow = &quot;horizontal&quot; }</code></pre>
<p class="apple-label">Possible values</p>
<ul class="apple-values"><li><code>horizontal</code></li><li><code>vertical</code></li><li><code>smart</code></li></ul>

</section>

<section class="apple-entry">

### `resize_window_shrink`

<p>Shrink the window by 5%. Rift shrinks it horizontally unless you choose an axis. With <code>smart</code>, it picks the nearest split.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="Minus"><span class="sr-only">Minus</span></kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;resize_window_shrink&quot;
{ resize_window_shrink = &quot;horizontal&quot; }</code></pre>
<p class="apple-label">Possible values</p>
<ul class="apple-values"><li><code>horizontal</code></li><li><code>vertical</code></li><li><code>smart</code></li></ul>

</section>

<section class="apple-entry">

### `resize_window_by`

<p>Resize the window horizontally.</p>
<pre class="apple-declaration"><code>{ resize_window_by = { amount = 0.05 } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>amount</code></dt><dd><p>A fraction. <code>0.05</code> grows the window by 5%, and <code>-0.05</code> shrinks it.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

### `balance`

<p>Even out split sizes in Traditional, BSP, and Scrolling.</p>
<pre class="apple-declaration"><code>&quot;balance&quot;</code></pre>

</section>

## Displays

<section class="apple-entry">

### `move_mouse_to_display`

<p>Move the pointer to another display. Use <code>left</code>, <code>right</code>, <code>up</code>, <code>down</code>, <code>next</code>, <code>prev</code>, an index from <code>0</code>, or a display UUID.</p>
<pre class="apple-declaration"><code>{ move_mouse_to_display = &quot;next&quot; }</code></pre>

</section>

<section class="apple-entry">

### `focus_display`

<p>Focus another display. Use <code>left</code>, <code>right</code>, <code>up</code>, <code>down</code>, <code>next</code>, <code>prev</code>, an index from <code>0</code>, or a display UUID.</p>
<pre class="apple-declaration"><code>{ focus_display = &quot;next&quot; }</code></pre>

</section>

<section class="apple-entry">

### `move_window_to_display`

<p>Send the window to another display.</p>
<pre class="apple-declaration"><code>{ move_window_to_display = { selector = &quot;next&quot; } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>selector</code></dt><dd><p>The display to send it to. Use <code>left</code>, <code>right</code>, <code>up</code>, <code>down</code>, <code>next</code>, <code>prev</code>, an index from <code>0</code>, or a display UUID.</p></dd></div>
<div><dt><code>window_id</code></dt><dd><p>The window to move. Rift moves the focused window if you leave this out.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

### `move_workspace_to_display`

<p>Move the active workspace’s windows to another display.</p>
<pre class="apple-declaration"><code>{ move_workspace_to_display = { selector = &quot;next&quot; } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>selector</code></dt><dd><p>The display to move it to. Use <code>left</code>, <code>right</code>, <code>up</code>, <code>down</code>, <code>next</code>, <code>prev</code>, an index from <code>0</code>, or a display UUID.</p></dd></div>
<div><dt><code>wrap_around</code></dt><dd><p>Continue from the opposite edge when there’s no display in that direction.</p></dd></div>
</dl>

</section>

## Overview

Overview must be [turned on](/guides/overview/). It also has its own [zoom and fit keys](/reference/configuration/ui/#setting-settings-ui-mission_control-keys), which work only while it’s open.

<section class="apple-entry">

### `show_mission_control_all`

<p>Open Overview.</p>
<pre class="apple-declaration"><code>&quot;show_mission_control_all&quot;</code></pre>

</section>

<section class="apple-entry">

### `dismiss_mission_control`

<p>Close Overview.</p>
<pre class="apple-declaration"><code>&quot;dismiss_mission_control&quot;</code></pre>

</section>

## Programs and Rift

<section class="apple-entry">

### `exec`

<p><a href="#run-a-program-with-exec">Run a program</a>. The bundled shortcut opens Terminal.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Enter"><span class="sr-only">Return</span></kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>{ exec = &quot;open -a Safari&quot; }</code></pre>

</section>

<section class="apple-entry">

### `debug`

<p>Print the layout tree to the log.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="Shift"><span class="sr-only">Shift</span></kbd><span class="sr-only">–</span><kbd data-key="KeyD">D</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;debug&quot;</code></pre>

</section>

<section class="apple-entry">

### `serialize`

<p>Print Rift’s state to the log.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Control"><span class="sr-only">Control</span></kbd><span class="sr-only">–</span><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="KeyS">S</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;serialize&quot;</code></pre>

</section>

<section class="apple-entry">

### `save_and_exit`

<p>Save the layout and quit Rift.</p>
<dl class="apple-meta"><div><dt>Shortcut</dt><dd><span class="chord"><kbd data-key="Control"><span class="sr-only">Control</span></kbd><span class="sr-only">–</span><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><span class="sr-only">–</span><kbd data-key="KeyQ">Q</kbd></span></dd></div></dl>
<pre class="apple-declaration"><code>&quot;save_and_exit&quot;</code></pre>

</section>

<section class="apple-entry">

### `save_layout`

<p>Save the layout to a file.</p>
<pre class="apple-declaration"><code>{ save_layout = { path = &quot;/path/to/layout.json&quot; } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>path</code></dt><dd><p>The file to write.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

### `restore_layout`

<p>Restore a layout from a file.</p>
<pre class="apple-declaration"><code>{ restore_layout = { path = &quot;/path/to/layout.json&quot;, scope = &quot;workspace&quot; } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>path</code></dt><dd><p>The file to read.</p></dd></div>
<div><dt><code>scope</code></dt><dd><p>How much to restore. Use <code>workspace</code>, <code>space</code>, or <code>displays</code>.</p></dd></div>
<div><dt><code>source</code></dt><dd><p>Where in the file to restore from. Use <code>saved_active_space</code> or <code>current_space</code>.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

### `reload_config`

<p>Reload the configuration file.</p>
<pre class="apple-declaration"><code>&quot;reload_config&quot;</code></pre>

</section>

<section class="apple-entry">

### `open_settings`

<p>Open Rift Settings.</p>
<pre class="apple-declaration"><code>&quot;open_settings&quot;</code></pre>

</section>

<section class="apple-entry">

### `binding_mode`

<p>Switch to a <a href="/reference/configuration/binding-modes/">binding mode</a> by name. <code>default</code> returns to <code>[keys]</code>.</p>
<pre class="apple-declaration"><code>{ binding_mode = &quot;default&quot; }</code></pre>

</section>

## Master Stack

For the [Master Stack](/layouts/master-stack/) layout only.

<section class="apple-entry">

### `adjust_master_ratio`

<p>Grow the main area by a fraction, or shrink it with a negative value.</p>
<pre class="apple-declaration"><code>{ adjust_master_ratio = 0.05 }</code></pre>

</section>

<section class="apple-entry">

### `adjust_master_count`

<p>Change how many windows share the main area.</p>
<pre class="apple-declaration"><code>{ adjust_master_count = { delta = 1 } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>delta</code></dt><dd><p>The number of windows to add. Negative values remove them.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

### `promote_to_master`

<p>Move the selected window into the main area.</p>
<pre class="apple-declaration"><code>&quot;promote_to_master&quot;</code></pre>

</section>

<section class="apple-entry">

### `swap_master_stack`

<p>Swap the first main window with the first supporting window.</p>
<pre class="apple-declaration"><code>&quot;swap_master_stack&quot;</code></pre>

</section>

<section class="apple-entry">

### `rotate_master_stack_next`

<p>Move every window one position toward the first main position.</p>
<pre class="apple-declaration"><code>&quot;rotate_master_stack_next&quot;</code></pre>

</section>

<section class="apple-entry">

### `rotate_master_stack_prev`

<p>Move every window one position away from the first main position.</p>
<pre class="apple-declaration"><code>&quot;rotate_master_stack_prev&quot;</code></pre>

</section>

## Scrolling

For the [Scrolling](/layouts/scrolling/) layout only.

<section class="apple-entry">

### `scroll_strip`

<p>Scroll the strip.</p>
<pre class="apple-declaration"><code>{ scroll_strip = { delta = 0.5 } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>delta</code></dt><dd><p>The number of columns. Negative values scroll back.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

### `snap_strip`

<p>Snap the strip to the nearest column.</p>
<pre class="apple-declaration"><code>&quot;snap_strip&quot;</code></pre>

</section>

<section class="apple-entry">

### `center_selection`

<p>Center the selected column, or undo centering.</p>
<pre class="apple-declaration"><code>&quot;center_selection&quot;</code></pre>

</section>

<section class="apple-entry">

### `switch_preset_column_width`

<p>Go to the next preset column width.</p>
<pre class="apple-declaration"><code>&quot;switch_preset_column_width&quot;
{ switch_preset_column_width = { backwards = true } }</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>backwards</code></dt><dd><p>Go to the previous width.</p></dd></div>
</dl>

</section>

## See also

<ul class="apple-topics">
<li><a href="/guides/shortcuts/">Bundled shortcuts</a></li>
<li><a href="/guides/window-management/#customize-keyboard-shortcuts">Keybindings guide</a></li>
<li><a href="/reference/configuration/binding-modes/">Binding modes</a></li>
<li><a href="/reference/configuration/modifiers/">Modifier combinations</a></li>
<li><a href="/reference/configuration/commands/">Commands and startup</a></li>
</ul>
