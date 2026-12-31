---
title: User interface
description: "Show workspace names in the menu bar, adjust stack tabs, and configure Rift’s Overview."
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

<!-- GENERATED FILE. Do not edit directly. -->

Show workspace names in the menu bar, adjust stack tabs, and configure Rift’s Overview.

The bundled config enables the stack line and disables the menu bar indicator and Mission Control.

:::note[Add this to your configuration]
Edit the matching section once and keep your other shortcuts. See [how to merge examples](/configuration/#add-examples-to-an-existing-file) or [start with a complete file](/configuration/#create-a-configuration-file).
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

<p>Include workspaces without windows in the menu bar.</p>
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

<p>Choose whether to show all workspaces or only the active one.</p>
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

<section class="apple-entry" id="setting-settings-ui-menu_bar-binding_mode_style">

### `binding_mode_style`

<p>In Text style, show the binding mode name or swap the plain and badge appearance.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><code>text</code> or <code>highlight</code></dd></div><div><dt>Default</dt><dd><code>&quot;text&quot;</code></dd></div></dl>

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

<p>Folder containing saved .ron layouts shown in the menu bar’s restore menus. ~ expands to your home directory.</p>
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

<p>Assign zoom and fit shortcuts that work only in Overview. Supplying this table replaces the built-in zoom and fit shortcuts. Leave it out to keep them.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>map of text to OverviewCommand (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

<p class="apple-label">Example</p>

```toml
[settings.ui.mission_control.keys]
Equal = "zoom_in"
Minus = "zoom_out"
"0" = "actual_size"
F = "fit_workspace"
"Shift + F" = "fit_all_workspaces"
```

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

<p>Show a preview of each window in Overview. Requires Screen Recording permission.</p>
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

<section class="apple-entry" id="setting-settings-ui-mission_control-initial_zoom">

### `initial_zoom`

<p>Starting zoom when opening Overview: a factor (0.08–2.0), &quot;fit_workspace&quot;, or &quot;fit_all_workspaces&quot;.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>number or <code>fit_workspace</code> or <code>fit_all_workspaces</code></dd></div><div><dt>Default</dt><dd><code>0.34</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-window_layout">

### `window_layout`

<p>How windows are arranged within each workspace in Overview.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><code>actual</code> or <code>spread</code></dd></div><div><dt>Default</dt><dd><code>&quot;actual&quot;</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-enabled">

### `enabled`

<p>Turn on Overview to see windows across Rift workspaces. Restart Rift after enabling this setting.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

<p class="apple-label">Example</p>

```toml
[settings.ui.mission_control]
enabled = true
```

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-fade_enabled">

### `fade_enabled`

<p>Fade Overview labels and decorations in and out.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-fade_duration_ms">

### `fade_duration_ms`

<p>Duration of Overview entry and camera navigation, in milliseconds.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>number</dd></div><div><dt>Default</dt><dd><code>180</code></dd></div></dl>

:::note
Omitting the entire containing table gives <code>0</code> instead.
:::

</section>

<p class="apple-label">Table</p>

## `[settings.ui.mission_control.gestures]`

Configure vertical trackpad swipes to open and close Overview. Enable Overview first with `settings.ui.mission_control.enabled = true`.

<section class="apple-entry" id="setting-settings-ui-mission_control-gestures-enabled">

### `enabled`

<p>Swipe up to open Overview and down to dismiss it.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

<p class="apple-label">Example</p>

```toml
[settings.ui.mission_control]
enabled = true

[settings.ui.mission_control.gestures]
enabled = true
fingers = 3
```

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-gestures-fingers">

### `fingers`

<p>Number of fingers required for a vertical swipe.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>whole number</dd></div><div><dt>Default</dt><dd><code>3</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-gestures-invert_vertical">

### `invert_vertical`

<p>Swipe down to open Overview and up to dismiss it.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-gestures-distance_pct">

### `distance_pct`

<p>Fraction of trackpad height needed to travel all the way into Overview.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>number</dd></div><div><dt>Default</dt><dd><code>0.22</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-gestures-commit_threshold">

### `commit_threshold`

<p>Fraction of the transition needed to finish a slow swipe on release.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>number</dd></div><div><dt>Default</dt><dd><code>0.25</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-settings-ui-mission_control-gestures-horizontal_tolerance">

### `horizontal_tolerance`

<p>Maximum sideways drift as a fraction of trackpad width or a percentage above 1.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>number</dd></div><div><dt>Default</dt><dd><code>0.4</code></dd></div></dl>

</section>

## See also

<ul class="apple-topics">
<li><a href="/guides/overview/">Find a window in Overview</a></li>
<li><a href="/guides/saved-layouts/">Save and restore a layout</a></li>
</ul>
