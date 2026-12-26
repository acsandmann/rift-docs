---
title: "Layout commands"
description: "Arrange the selected window or group"
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 2
---

<!-- GENERATED FILE. Do not edit directly. -->

Arrange the selected window or group. In Traditional and BSP, use `rift-cli execute layout balance` to even out the splits.

<section class="apple-entry">

## `ascend`

<p>Select the group that contains the current selection.</p>
<pre class="apple-declaration"><code>rift-cli execute layout ascend</code></pre>

</section>

<section class="apple-entry">

## `descend`

<p>Select a child of the current group.</p>
<pre class="apple-declaration"><code>rift-cli execute layout descend</code></pre>

</section>

<section class="apple-entry">

## `move-node`

<p>Move the selected node in a direction.</p>
<pre class="apple-declaration"><code>rift-cli execute layout move-node &lt;<a href="/reference/cli/#value-direction">DIRECTION</a>&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;<a href="/reference/cli/#value-direction">DIRECTION</a>&gt;</code></dt><dd><p>One of <code>left</code>, <code>right</code>, <code>up</code>, or <code>down</code>, relative to the current window, selection, display, or macOS Space.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `join-window`

<p>Group the selected window with its neighbor in the chosen direction.</p>
<pre class="apple-declaration"><code>rift-cli execute layout join-window &lt;<a href="/reference/cli/#value-direction">DIRECTION</a>&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;<a href="/reference/cli/#value-direction">DIRECTION</a>&gt;</code></dt><dd><p>One of <code>left</code>, <code>right</code>, <code>up</code>, or <code>down</code>, relative to the current window, selection, display, or macOS Space.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `consume-or-expel-window`

<p>Join with a neighbor, or unjoin when the selected window is already joined.</p>
<pre class="apple-declaration"><code>rift-cli execute layout consume-or-expel-window &lt;<a href="/reference/cli/#value-direction">DIRECTION</a>&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;<a href="/reference/cli/#value-direction">DIRECTION</a>&gt;</code></dt><dd><p>One of <code>left</code>, <code>right</code>, <code>up</code>, or <code>down</code>, relative to the current window, selection, display, or macOS Space.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `toggle-stack`

<p>Toggle stacked state for the selected container.</p>
<pre class="apple-declaration"><code>rift-cli execute layout toggle-stack</code></pre>

</section>

<section class="apple-entry">

## `toggle-column-accordion`

<p>Switch the selected scrolling column between rows and accordion.</p>
<pre class="apple-declaration"><code>rift-cli execute layout toggle-column-accordion</code></pre>

</section>

<section class="apple-entry">

## `toggle-orientation`

<p>Switch between horizontal and vertical arrangements.</p>
<pre class="apple-declaration"><code>rift-cli execute layout toggle-orientation</code></pre>

</section>

<section class="apple-entry">

## `balance`

<p>Even out split sizes along each axis (bsp and traditional layouts only).</p>
<pre class="apple-declaration"><code>rift-cli execute layout balance</code></pre>

</section>

<section class="apple-entry">

## `unjoin`

<p>Unjoin previously joined windows.</p>
<pre class="apple-declaration"><code>rift-cli execute layout unjoin</code></pre>

</section>

<section class="apple-entry">

## `toggle-focus-float`

<p>Switch focus between tiled and floating windows.</p>
<pre class="apple-declaration"><code>rift-cli execute layout toggle-focus-float</code></pre>

</section>

<section class="apple-entry">

## `adjust-master-ratio`

<p>Change how much space the main area occupies in Master Stack.</p>
<pre class="apple-declaration"><code>rift-cli execute layout adjust-master-ratio &lt;DELTA&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;DELTA&gt;</code></dt><dd><p>Change in the main area’s share. Use <code>0.05</code> to add five percentage points.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `adjust-master-count`

<p>Change how many windows share the main area in Master Stack.</p>
<pre class="apple-declaration"><code>rift-cli execute layout adjust-master-count &lt;DELTA&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;DELTA&gt;</code></dt><dd><p>Number of windows to add to or remove from the main area.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `promote-to-master`

<p>Move the selected window into the main area in Master Stack.</p>
<pre class="apple-declaration"><code>rift-cli execute layout promote-to-master</code></pre>

</section>

<section class="apple-entry">

## `swap-master-stack`

<p>Swap the first main window with the first supporting window in Master Stack.</p>
<pre class="apple-declaration"><code>rift-cli execute layout swap-master-stack</code></pre>

</section>

<section class="apple-entry">

## `rotate-master-stack-next`

<p>Rotate windows toward the first main position in Master Stack.</p>
<pre class="apple-declaration"><code>rift-cli execute layout rotate-master-stack-next</code></pre>

</section>

<section class="apple-entry">

## `rotate-master-stack-prev`

<p>Rotate windows away from the first main position in Master Stack.</p>
<pre class="apple-declaration"><code>rift-cli execute layout rotate-master-stack-prev</code></pre>

</section>

<section class="apple-entry">

## `swap-windows`

<p>Swap two windows by window id (<code>WindowId { pid: ..., idx: ... }</code>).</p>
<pre class="apple-declaration"><code>rift-cli execute layout swap-windows &lt;A&gt; &lt;B&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;A&gt;</code></dt><dd><p>First window ID from <code>rift-cli query windows</code>.</p></dd></div>
<div><dt><code>&lt;B&gt;</code></dt><dd><p>Second window ID from <code>rift-cli query windows</code>.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `scroll-strip`

<p>Scroll the strip by a normalized delta (scrolling layout only).</p>
<pre class="apple-declaration"><code>rift-cli execute layout scroll-strip &lt;DELTA&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;DELTA&gt;</code></dt><dd><p>Amount to scroll as a fraction of the strip viewport.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `snap-strip`

<p>Snap the strip to the nearest column boundary (scrolling layout only).</p>
<pre class="apple-declaration"><code>rift-cli execute layout snap-strip</code></pre>

</section>

<section class="apple-entry">

## `switch-preset-column-width`

<p>Switch to the next preset column width (scrolling layout only).</p>
<pre class="apple-declaration"><code>rift-cli execute layout switch-preset-column-width [OPTIONS]</code></pre>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>--backwards</code></dt><dd><p>Step through the choices in reverse order.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `center-selection`

<p>Toggle centering of the selected column in scrolling layout. If invoked again on the same selection, centering is removed.</p>
<pre class="apple-declaration"><code>rift-cli execute layout center-selection</code></pre>

</section>

## See also

<ul class="apple-topics">
<li><a href="/reference/cli/execute/">Execute overview</a></li>
<li><a href="/reference/cli/">CLI overview</a></li>
</ul>
