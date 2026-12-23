---
title: "macOS Space commands"
description: "Control macOS desktops"
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 2
---

<!-- GENERATED FILE. Do not edit directly. -->

Control macOS desktops. Run `rift-cli execute space toggle-activated` to turn tiling on or off for the current Space. For Rift workspaces, use [workspace commands](/reference/cli/execute/workspace/).

Generated from `rift-cli` at `v0.9.4-3-g9c873a4f-dirty`.

<section class="apple-entry">

## `toggle-activated`

<p>Turn window management on or off for the current macOS Space.</p>
<pre class="apple-declaration"><code>rift-cli execute space toggle-activated</code></pre>

</section>

<section class="apple-entry">

## `switch`

<p>Switch to an adjacent macOS desktop.</p>
<pre class="apple-declaration"><code>rift-cli execute space switch &lt;<a href="/reference/cli/#value-direction">DIRECTION</a>&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;<a href="/reference/cli/#value-direction">DIRECTION</a>&gt;</code></dt><dd><p>Direction to switch (left, right, up, down).</p></dd></div>
</dl>

</section>

## See also

<ul class="apple-topics">
<li><a href="/reference/cli/execute/">Execute overview</a></li>
<li><a href="/reference/cli/">CLI overview</a></li>
</ul>
