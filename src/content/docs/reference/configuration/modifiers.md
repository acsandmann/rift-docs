---
title: Modifier combinations
description: "Name a combination of modifier keys, such as Option + Shift, and reuse it in shortcuts."
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 3
---

<!--
GENERATED FILE. Do not edit directly.
Generated from Rift v0.9.4-3-g9c873a4f-dirty.
-->

Name a combination of modifier keys, such as Option + Shift, and reuse it in shortcuts.

Use spaces around `+` when referencing a name: `main + H`.

:::note[Add this to your configuration]
Edit the matching section once and keep your other shortcuts. See [how to merge examples](/configuration/#add-examples-to-an-existing-file) or [start with a complete file](/configuration/#create-a-configuration-file).
:::

<p class="apple-label">Example</p>

```toml
[modifier_combinations]
main = "Alt + Shift"

[keys]
"main + H" = { move_focus = "left" }
```

## See also

<ul class="apple-topics">
<li><a href="/guides/window-management/#customize-keyboard-shortcuts">Keybindings guide</a></li>
<li><a href="/reference/configuration/keybindings/">Keybinding reference</a></li>
</ul>
