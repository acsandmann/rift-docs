---
title: User interface
description: "Optional indicators for the menu bar, stack line, and Mission Control."
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

<!--
GENERATED FILE. Do not edit directly.
Generated from Rift v0.9.4-dirty.
-->

Optional indicators for the menu bar, stack line, and Mission Control.

The bundled config enables the stack line and disables the menu bar indicator and Mission Control.

:::note[Examples are config fragments]
Edit matching tables in your existing config; do not repeat their headers. Keep your `[keys]` shortcuts. For a complete file, start with [Quick start](/quick-start/).
:::

<p class="apple-label">Example</p>

```toml
[settings.ui.menu_bar]
enabled = true
display_style = "label"
active_label = "name"
```

<p class="apple-label">Table</p>

## `[settings.ui]`

Settings for Rift's visual indicators and workspace overview.

<p class="apple-label">Table</p>

## `[settings.ui.menu_bar]`

Show workspace status in the macOS menu bar.

<section class="apple-entry" id="setting-settings-ui-menu_bar-enabled">

### `enabled`

<p>Enable the menu bar workspace indicator.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>true</code></dd></div></dl>

:::note
The bundled config sets this to <code>false</code>, and omitting the whole <a href="/reference/configuration/ui/#settingsuimenu_bar"><code>[settings.ui.menu_bar]</code></a> table also leaves the indicator off. When you include the table without <a href="/reference/configuration/ui/#setting-settings-ui-menu_bar-enabled"><code>enabled</code></a>, the field defaults to <code>true</code>.
:::

</section>

<section class="apple-entry" id="setting-settings-ui-menu_bar-show_empty">

### `show_empty`

<p>Include workspaces that currently have no windows.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-menu_bar-show_binding_mode">

### `show_binding_mode`

<p>Show the active binding mode beside workspaces, except in default mode.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>true</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-menu_bar-current_display_only">

### `current_display_only`

<p>Only show workspaces from the display currently hosting the active menu bar.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-menu_bar-mode">

### `mode`

<p>Show every workspace or only the active one.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><code>all</code> or <code>active</code></dd></div><div><dt>Default</dt><dd><code>&quot;all&quot;</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-menu_bar-active_label">

### `active_label`

<p>Label a workspace with its one-based workspace number or its configured name.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><code>index</code> or <code>name</code></dd></div><div><dt>Default</dt><dd><code>&quot;index&quot;</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-menu_bar-display_style">

### `display_style`

<p>Draw a miniature representation of each workspace’s windows (<code>layout</code>) or show a number or name (<code>label</code>).</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><code>layout</code> or <code>label</code> or <code>text</code></dd></div><div><dt>Default</dt><dd><code>&quot;layout&quot;</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-menu_bar-text_indicator_style">

### `text_indicator_style`

<p>Show the current workspace label or symbol plain or inside a rounded badge in Text style.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><code>plain</code> or <code>badge</code></dd></div><div><dt>Default</dt><dd><code>&quot;plain&quot;</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-menu_bar-workspace_symbols">

### `workspace_symbols`

<p>In text style, replace the current workspace name with an SF Symbol. Keys are exact workspace names. Missing or unavailable symbols use text.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>map of text to String</dd></div><div><dt>Default</dt><dd>Empty table</dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-menu_bar-show_fullscreen_indicator">

### `show_fullscreen_indicator`

<p>Wrap a fullscreen workspace indicator in brackets.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-menu_bar-layout_folder">

### `layout_folder`

<p>Folder containing saved <code>.ron</code> layouts shown in the menu bar’s restore menus. <code>~</code> expands to your home directory.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>path</dd></div><div><dt>Default</dt><dd><code>&quot;~/.config/rift/layouts&quot;</code></dd></div></dl>

</section>

<p class="apple-label">Table</p>

## `[settings.ui.stack_line]`

Show a small edge indicator for stacked windows.

<section class="apple-entry" id="setting-settings-ui-stack_line-enabled">

### `enabled`

<p>Enable the stack-line indicator.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>true</code></dd></div></dl>

<p class="apple-label">Example</p>

```toml
[settings.ui.stack_line]
enabled = true
hover = "click"
```

</section>

<section class="apple-entry" id="setting-settings-ui-stack_line-hover">

### `hover`

<p>Choose whether the indicator responds to a click or pointer hover.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><code>click</code> or <code>hover</code></dd></div><div><dt>Default</dt><dd><code>&quot;hover&quot;</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-stack_line-horiz_placement">

### `horiz_placement`

<p>Place the stack line at the top or bottom edge of the window.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><code>top</code> or <code>bottom</code></dd></div><div><dt>Default</dt><dd><code>&quot;top&quot;</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-stack_line-vert_placement">

### `vert_placement`

<p>Place the stack line at the left or right edge of the window.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><code>left</code> or <code>right</code></dd></div><div><dt>Default</dt><dd><code>&quot;left&quot;</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-stack_line-thickness">

### `thickness`

<p>Thickness of the stack-line indicator in points. Must be at least 20.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>number</dd></div><div><dt>Default</dt><dd><code>28</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-stack_line-spacing">

### `spacing`

<p>Distance from the window edge to the indicator, in macOS points.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>number</dd></div><div><dt>Default</dt><dd><code>0</code></dd></div></dl>

</section>

<p class="apple-label">Table</p>

## `[settings.ui.mission_control]`

Rift’s own Mission Control-style workspace overview.

<section class="apple-entry" id="setting-settings-ui-mission_control-keys">

### `keys`

<p>Overview-only shortcuts. An omitted map uses the built-in bindings.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>map of text to OverviewCommand (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-activate_on_hotkey_release">

### `activate_on_hotkey_release`

<p>Release the shortcut key and all modifier keys to switch to the selected window or workspace. When turned off, press Return or click to switch.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-prevent_wrapping">

### `prevent_wrapping`

<p>Stop directional window selection at the first and last windows in Overview.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-show_empty_workspaces">

### `show_empty_workspaces`

<p>Include workspaces without windows in Overview.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>true</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-window_previews">

### `window_previews`

<p>Show window previews in Rift’s Mission Control overview.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>true</code></dd></div></dl>

:::note
Omitting the entire containing table gives <code>false</code> instead.
:::

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-hide_toolbar">

### `hide_toolbar`

<p>Hide the camera and navigation controls in the corner of Overview.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-enabled">

### `enabled`

<p>Enable Rift’s Mission Control helper.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

<p class="apple-label">Example</p>

```toml
[settings.ui.mission_control]
enabled = true
```

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-fade_enabled">

### `fade_enabled`

<p>Fade managed windows during Mission Control transitions.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-fade_duration_ms">

### `fade_duration_ms`

<p>Fade duration in milliseconds.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>number</dd></div><div><dt>Default</dt><dd><code>180</code></dd></div></dl>

:::note
Omitting the entire containing table gives <code>0</code> instead.
:::

</section>

## See also

<ul class="apple-topics">
<li><a href="/configuration/">Configuration guide</a></li>
<li><a href="/guides/window-management/">Window management</a></li>
</ul>
