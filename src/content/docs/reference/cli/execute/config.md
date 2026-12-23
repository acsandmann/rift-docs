---
title: "Configuration commands"
description: "Inspect or change the running configuration"
editUrl: false
tableOfContents:
  minHeadingLevel: 2
  maxHeadingLevel: 2
---

<!-- GENERATED FILE. Do not edit directly. -->

Inspect or change the running configuration. Use `rift-cli execute config save` to write changes to the active file or `rift-cli execute config reload` to read that file again. See [Configuration](/configuration/) for examples.

Generated from `rift-cli` at `v0.9.4-3-g9c873a4f-dirty`.

<section class="apple-entry">

## `set-animate`

<p>Turn animations on or off.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-animate &lt;VALUE&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;VALUE&gt;</code></dt><dd><p>Use <code>true</code> to animate window changes or <code>false</code> to turn animations off.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-animation-duration`

<p>Set the animation duration in seconds.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-animation-duration &lt;VALUE&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;VALUE&gt;</code></dt><dd><p>Duration in seconds, such as <code>0.2</code>.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-animation-fps`

<p>Set the animation frame rate.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-animation-fps &lt;VALUE&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;VALUE&gt;</code></dt><dd><p>Frame rate limit. Use <code>0</code> to follow the display.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-animation-easing`

<p>Set the motion style (spring, linear, ease_out_cubic, etc.).</p>
<pre class="apple-declaration"><code>rift-cli execute config set-animation-easing &lt;VALUE&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;VALUE&gt;</code></dt><dd><p>Motion curve, such as <code>spring</code> or <code>linear</code>.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-mouse-follows-focus`

<p>Choose whether the pointer moves to the newly focused window.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-mouse-follows-focus &lt;VALUE&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;VALUE&gt;</code></dt><dd><dl class="apple-meta"><div><dt>Values</dt><dd><code>true</code>, <code>false</code></dd></div></dl></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-mouse-hides-on-focus`

<p>Show or hide the pointer after focus changes.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-mouse-hides-on-focus &lt;VALUE&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;VALUE&gt;</code></dt><dd><dl class="apple-meta"><div><dt>Values</dt><dd><code>true</code>, <code>false</code></dd></div></dl></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-focus-follows-mouse`

<p>Enable or disable focusing windows under the pointer.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-focus-follows-mouse &lt;VALUE&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;VALUE&gt;</code></dt><dd><dl class="apple-meta"><div><dt>Values</dt><dd><code>true</code>, <code>false</code></dd></div></dl></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-stack-offset`

<p>Set the distance between overlapping windows in Stack.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-stack-offset &lt;VALUE&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;VALUE&gt;</code></dt><dd><p>Distance between successive windows in points.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-stack-default-orientation`

<p>Set the default stack orientation behavior. Value should be one of: &quot;perpendicular&quot;, &quot;same&quot;, &quot;horizontal&quot;, or &quot;vertical&quot;.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-stack-default-orientation &lt;VALUE&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;VALUE&gt;</code></dt><dd><p>Use <code>same</code>, <code>perpendicular</code>, <code>horizontal</code>, or <code>vertical</code>.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-outer-gaps`

<p>Set the outer gap on each screen edge.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-outer-gaps &lt;TOP&gt; &lt;LEFT&gt; &lt;BOTTOM&gt; &lt;RIGHT&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;TOP&gt;</code></dt><dd><p>Distance from the top edge in points.</p></dd></div>
<div><dt><code>&lt;LEFT&gt;</code></dt><dd><p>Distance from the left edge in points.</p></dd></div>
<div><dt><code>&lt;BOTTOM&gt;</code></dt><dd><p>Distance from the bottom edge in points.</p></dd></div>
<div><dt><code>&lt;RIGHT&gt;</code></dt><dd><p>Distance from the right edge in points.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-inner-gaps`

<p>Set the horizontal and vertical gaps between windows.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-inner-gaps &lt;HORIZONTAL&gt; &lt;VERTICAL&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;HORIZONTAL&gt;</code></dt><dd><p>Horizontal distance between windows in points.</p></dd></div>
<div><dt><code>&lt;VERTICAL&gt;</code></dt><dd><p>Vertical distance between windows in points.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set-workspace-names`

<p>Name workspaces in the order they appear.</p>
<pre class="apple-declaration"><code>rift-cli execute config set-workspace-names [NAMES]...</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>[NAMES]...</code></dt><dd><p>Workspace names in order, separated by spaces. Quote names that contain spaces.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `set`

<p>Change one setting by its path. For example, <code>rift-cli execute config set settings.animate true</code> turns on animations.</p>
<pre class="apple-declaration"><code>rift-cli execute config set &lt;KEY&gt; &lt;VALUE&gt;</code></pre>
<p class="apple-label">Arguments</p>
<dl class="apple-parameters">
<div><dt><code>&lt;KEY&gt;</code></dt><dd><p>Dot-separated key path (e.g. settings.animate or settings.layout.gaps.outer.top).</p></dd></div>
<div><dt><code>&lt;VALUE&gt;</code></dt><dd><p>Value should be valid JSON (true, 1, &quot;string&quot;, {&quot;a&quot;:1}), but if it's not valid JSON it will be treated as a string.</p></dd></div>
</dl>

</section>

<section class="apple-entry">

## `get`

<p>Show the current settings as JSON.</p>
<pre class="apple-declaration"><code>rift-cli execute config get</code></pre>

</section>

<section class="apple-entry">

## `save`

<p>Write the current settings to the active configuration file.</p>
<pre class="apple-declaration"><code>rift-cli execute config save</code></pre>

</section>

<section class="apple-entry">

## `reload`

<p>Read and validate the file. If validation fails, Rift keeps the previous settings.</p>
<pre class="apple-declaration"><code>rift-cli execute config reload</code></pre>

</section>

## See also

<ul class="apple-topics">
<li><a href="/reference/cli/execute/">Execute overview</a></li>
<li><a href="/reference/cli/">CLI overview</a></li>
</ul>
