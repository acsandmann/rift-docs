---
title: "Workspace commands"
description: "Switch workspaces, move a window, or try a layout"
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 2
---

<!-- GENERATED FILE. Do not edit directly. -->

Switch workspaces, move a window, or try a layout. Run `rift-cli query workspaces` first. Index `0` selects the first workspace.

Generated from `rift-cli` at `v0.9.4-3-g9c873a4f-dirty`.

<section class="apple-entry">

## `next`

<p>Switch to next workspace.</p>
<pre class="apple-declaration"><code>rift-cli execute workspace next [SKIP_EMPTY]</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>[SKIP_EMPTY]</code></dt><dd><dl class="apple-meta"><div><dt>Values</dt><dd><code>true</code>, <code>false</code></dd></div></dl></dd></div>
</dl>

</section>

<section class="apple-entry">

## `prev`

<p>Switch to previous workspace.</p>
<pre class="apple-declaration"><code>rift-cli execute workspace prev [SKIP_EMPTY]</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>[SKIP_EMPTY]</code></dt><dd><dl class="apple-meta"><div><dt>Values</dt><dd><code>true</code>, <code>false</code></dd></div></dl></dd></div>
</dl>

</section>

<section class="apple-entry">

## `switch`

<p>Switch to specific workspace.</p>
<pre class="apple-declaration"><code>rift-cli execute workspace switch &lt;<a href="/reference/cli/#value-workspace-id">WORKSPACE_ID</a>&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;<a href="/reference/cli/#value-workspace-id">WORKSPACE_ID</a>&gt;</code></dt><dd><p>A zero-based Rift virtual-workspace index. <code>0</code> identifies the first workspace.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `move-window`

<p>Move current window to workspace.</p>
<pre class="apple-declaration"><code>rift-cli execute workspace move-window [OPTIONS] &lt;<a href="/reference/cli/#value-workspace-id">WORKSPACE_ID</a>&gt; [WINDOW_ID]</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;<a href="/reference/cli/#value-workspace-id">WORKSPACE_ID</a>&gt;</code></dt><dd><p>A zero-based Rift virtual-workspace index. <code>0</code> identifies the first workspace.</p></dd></div>
<div><dt><code>[WINDOW_ID]</code></dt><dd><p>Numeric window index (<code>idx</code>). Omit it to move the focused window.</p></dd></div>
</dl>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>--follow</code></dt><dd><p>Switch to the destination workspace after moving the window.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `create`

<p>Create a new workspace.</p>
<pre class="apple-declaration"><code>rift-cli execute workspace create</code></pre>

</section>

<section class="apple-entry">

## `last`

<p>Return to the previously active workspace.</p>
<pre class="apple-declaration"><code>rift-cli execute workspace last</code></pre>

</section>

<section class="apple-entry">

## `set-layout`

<p>Set layout mode for a workspace (or active workspace when omitted).</p>
<pre class="apple-declaration"><code>rift-cli execute workspace set-layout [OPTIONS] &lt;<a href="/reference/cli/#value-mode">MODE</a>&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;<a href="/reference/cli/#value-mode">MODE</a>&gt;</code></dt><dd><p>Layout mode: traditional, bsp, stack, master_stack, scrolling, floating.</p></dd></div>
</dl>
<p class="apple-label">Options</p>
<dl class="apple-parameters">
<div><dt><code>--workspace-id &lt;<a href="/reference/cli/#value-workspace-id">WORKSPACE_ID</a>&gt;</code></dt><dd><p>Workspace index (0-based). Defaults to active workspace if omitted.</p></dd></div>
</dl>

</section>

## See also

<ul class="apple-topics">
<li><a href="/reference/cli/execute/">Execute overview</a></li>
<li><a href="/reference/cli/">CLI overview</a></li>
</ul>
