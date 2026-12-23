---
title: App rules
description: "Match windows and control their placement, size, focus, or management."
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

<!--
GENERATED FILE. Do not edit directly.
Generated from Rift v0.9.4-3-g9c873a4f-dirty.
-->

Match windows and control their placement, size, focus, or management.

See how [matching rules work together](/guides/app-rules/#when-more-than-one-rule-matches). If this is your first rule, check your [workspace mode](/guides/workspaces/#choose-a-workspace-mode).

:::note[Add this to your configuration]
Edit the matching section once and keep your other shortcuts. See [how to merge examples](/configuration/#add-examples-to-an-existing-file) or [start with a complete file](/configuration/#create-a-configuration-file).
:::

Send Terminal to the second workspace and keep Calculator floating. Replace an empty `app_rules = []` before adding these entries. If you already have an inline list, [add the rules inside it](/guides/app-rules/#keep-calculator-floating).

<p class="apple-label">Example</p>

```toml
[[virtual_workspaces.app_rules]]
app_id = "com.apple.Terminal"
workspace = 1

[[virtual_workspaces.app_rules]]
app_id = "com.apple.Calculator"
floating = true
```

<p class="apple-label">Array of tables</p>

## `[[virtual_workspaces.app_rules]]`

Every condition in a rule must match. Rules can contribute different actions to the same window. More specific rules take priority for placement.

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-app_id">

### `app_id`

<p>Full application bundle ID, such as <code>com.apple.Terminal</code>. The match ignores ASCII letter case.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>text (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-workspace">

### `workspace`

<p>Use a name from <code>workspace_names</code> or a zero-based index. If you omit this field, another matching rule can supply the destination.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>workspace name or zero-based index (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-floating">

### `floating`

<p>Set <code>true</code> to float a window or <code>false</code> to tile it. Omit this field to let another matching rule supply it or leave the floating state unchanged.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-position">

### `position`

<p>Initial normalized position for a floating window. Both <code>x</code> and <code>y</code> are between <code>0.0</code> and <code>1.0</code>; position is only valid when <code>floating = true</code>.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><a href="/reference/configuration/app-rules/#virtual_workspacesapp_rulesposition">table</a> (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

<p class="apple-label">Example</p>

```toml
[[virtual_workspaces.app_rules]]
app_id = "com.apple.Calculator"
floating = true
position = { x = 0.5, y = 0.5 }
```

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-size">

### `size`

<p>Set width or height once with a number above <code>1</code> in points or a percentage such as <code>&quot;50%&quot;</code>. Numbers greater than <code>0</code> and at most <code>1</code> are fractions of the display dimension. Comparison strings use <code>=</code>, <code>&lt;</code>, <code>&gt;</code>, <code>&lt;=</code>, or <code>&gt;=</code> to match the initial size before Rift arranges the window. Both comparisons must match when specified.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd><a href="/reference/configuration/app-rules/#virtual_workspacesapp_rulessize">table</a> (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

<p class="apple-label">Example</p>

```toml
[[virtual_workspaces.app_rules]]
app_id = "com.apple.Safari"
floating = true
size = { w = "<400", h = 500 }
```

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-focus">

### `focus`

<p>Focus the window after applying this rule, switching virtual workspaces if needed.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean</dd></div><div><dt>Default</dt><dd><code>false</code></dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-disable_focus_follows_mouse">

### `disable_focus_follows_mouse`

<p>Optional: Pause focus-follows-mouse while a matching window is active.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-manage">

### `manage`

<p>Set <code>false</code> to exclude matching windows from Rift. Set <code>true</code> to override the normal manageability checks for visible windows. Omit it to keep the normal checks. With <code>false</code>, omit placement and focus actions because they are ignored.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-app_name">

### `app_name`

<p>Case-insensitive containment match against the app name. Rift matches when the rule contains the app name or the app name contains the rule. Prefer <a href="/reference/configuration/app-rules/#setting-virtual_workspaces-app_rules-app_id"><code>app_id</code></a> for an exact application match.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>text (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-title_regex">

### `title_regex`

<p>Case-insensitive regular expression matched against the window title. Use <a href="/reference/configuration/app-rules/#setting-virtual_workspaces-app_rules-title_substring"><code>title_substring</code></a> when you do not need a pattern.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>text (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-title_substring">

### `title_substring`

<p>Case-insensitive literal text matched anywhere in the window title.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>text (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-ax_role">

### `ax_role`

<p>Exact macOS Accessibility role, such as <code>AXWindow</code>. Useful when an app creates several kinds of windows.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>text (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-ax_subrole">

### `ax_subrole`

<p>Exact macOS Accessibility subrole, such as <code>AXDialog</code>, to distinguish dialogs from normal windows.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>text (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-is_resizable">

### `is_resizable`

<p>Optional: Match whether macOS reports the window as resizable (<code>AXSize</code> settable).</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>boolean (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-window_tags">

### `window_tags`

<p>Required SLS window tags; all bits must be present.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>whole number (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<p class="apple-label">Table</p>

## `[virtual_workspaces.app_rules.position]`

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-position-x">

### `x`

<p>Horizontal position: <code>0.0</code> is the left edge and <code>1.0</code> is the right edge.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>number</dd></div><div><dt>Requirement</dt><dd>Required</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-position-y">

### `y`

<p>Vertical position: <code>0.0</code> is the top edge and <code>1.0</code> is the bottom edge.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>number</dd></div><div><dt>Requirement</dt><dd>Required</dd></div></dl>

</section>

<p class="apple-label">Table</p>

## `[virtual_workspaces.app_rules.size]`

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-size-w">

### `w`

<p>Resize width or compare the initial width. Use points, a percentage, or a comparison such as <code>&quot;&lt;400&quot;</code>.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>points, percentage, fraction, or comparison (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

<section class="apple-entry" id="setting-virtual_workspaces-app_rules-size-h">

### `h`

<p>Resize height or compare the initial height. Use points, a percentage, or a comparison such as <code>&quot;&lt;400&quot;</code>.</p>
<dl class="apple-meta"><div><dt>Type</dt><dd>points, percentage, fraction, or comparison (optional)</dd></div><div><dt>Default</dt><dd>Not set</dd></div></dl>

</section>

## See also

<ul class="apple-topics">
<li><a href="/guides/app-rules/">App rules guide</a></li>
<li><a href="/guides/workspaces/">Virtual workspaces</a></li>
</ul>
