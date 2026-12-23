---
title: "Window commands"
description: "Focus, resize, or close a window"
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 2
---

<!-- GENERATED FILE. Do not edit directly. -->

Focus, resize, or close a window. To move focus to the window on the left, run `rift-cli execute window focus left`.

Generated from `rift-cli` at `v0.9.4-3-g9c873a4f-dirty`.

<section class="apple-entry">

## `next`

<p>Focus the next window.</p>
<pre class="apple-declaration"><code>rift-cli execute window next</code></pre>

</section>

<section class="apple-entry">

## `prev`

<p>Focus the previous window.</p>
<pre class="apple-declaration"><code>rift-cli execute window prev</code></pre>

</section>

<section class="apple-entry">

## `cycle`

<p>Cycle through all windows on the active workspace by app name and window ID.</p>
<pre class="apple-declaration"><code>rift-cli execute window cycle [OPTIONS]</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>--backwards</code></dt><dd><p>Visit windows in reverse order.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `focus`

<p>Focus a window by direction or by a specific window ID.</p>
<pre class="apple-declaration"><code>rift-cli execute window focus [OPTIONS] [<a href="/reference/cli/#value-direction">DIRECTION</a>]</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>[<a href="/reference/cli/#value-direction">DIRECTION</a>]</code></dt><dd><p>Direction to focus (left, right, up, down).</p></dd></div>
</dl>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>--window-id &lt;<a href="/reference/cli/#value-window-id">WINDOW_ID</a>&gt;</code></dt><dd><p>Rift window ID as JSON (<code>{&quot;pid&quot;:123,&quot;idx&quot;:456}</code>) or debug text.</p></dd></div>
<div><dt><code>--window-server-id &lt;<a href="/reference/cli/#value-window-server-id">WINDOW_SERVER_ID</a>&gt;</code></dt><dd><p>Optional macOS window server ID for the target window.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `toggle-float`

<p>Float the focused window or return it to the tiled layout.</p>
<pre class="apple-declaration"><code>rift-cli execute window toggle-float</code></pre>

</section>

<section class="apple-entry">

## `toggle-fullscreen`

<p>Toggle fullscreen mode (fills the whole screen, ignores outer gaps).</p>
<pre class="apple-declaration"><code>rift-cli execute window toggle-fullscreen</code></pre>

</section>

<section class="apple-entry">

## `toggle-fullscreen-within-gaps`

<p>Fill the available area inside the outer gaps. Run again to restore the window.</p>
<pre class="apple-declaration"><code>rift-cli execute window toggle-fullscreen-within-gaps</code></pre>

</section>

<section class="apple-entry">

## `resize-grow`

<p>Grow the current window size (increments by ~5%).</p>
<pre class="apple-declaration"><code>rift-cli execute window resize-grow [OPTIONS]</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>--orientation &lt;<a href="/reference/cli/#value-orientation">ORIENTATION</a>&gt;</code></dt><dd><p>Axis to resize; smart chooses the nearest applicable split.</p><dl class="apple-meta"><div><dt>Default</dt><dd><code>horizontal</code></dd></div><div><dt>Values</dt><dd><code>horizontal</code>, <code>vertical</code>, <code>smart</code></dd></div></dl></dd></div>
</dl>

</section>

<section class="apple-entry">

## `resize-shrink`

<p>Shrink the current window size (decrements by ~5%).</p>
<pre class="apple-declaration"><code>rift-cli execute window resize-shrink [OPTIONS]</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>--orientation &lt;<a href="/reference/cli/#value-orientation">ORIENTATION</a>&gt;</code></dt><dd><p>Axis to resize; smart chooses the nearest applicable split.</p><dl class="apple-meta"><div><dt>Default</dt><dd><code>horizontal</code></dd></div><div><dt>Values</dt><dd><code>horizontal</code>, <code>vertical</code>, <code>smart</code></dd></div></dl></dd></div>
</dl>

</section>

<section class="apple-entry">

## `resize-by`

<p>Use a positive fraction to grow the selection or a negative fraction to shrink it.</p>
<pre class="apple-declaration"><code>rift-cli execute window resize-by --amount &lt;AMOUNT&gt;</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>--amount &lt;AMOUNT&gt;</code></dt><dd><p>Change as a fraction of the current size. Use <code>0.05</code> to grow by 5%.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `close`

<p>Close a window as you would with Command–W.</p>
<pre class="apple-declaration"><code>rift-cli execute window close [OPTIONS]</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>--window-id &lt;<a href="/reference/cli/#value-window-server-id">WINDOW_ID</a>&gt;</code></dt><dd><p>Optional window server ID; defaults to the focused window [aliases: --window-server-id].</p></dd></div>
</dl>

</section>

## See also

<ul class="apple-topics">
<li><a href="/reference/cli/execute/">Execute overview</a></li>
<li><a href="/reference/cli/">CLI overview</a></li>
</ul>
