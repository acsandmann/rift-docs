---
title: Rift vs. yabai
description: "Switching from yabai to Rift on macOS: no disabling SIP, built-in shortcuts and Settings, six layouts per workspace, native tabs, and smooth animations."
date: 2026-11-27
excerpt: Fast macOS tiling, instant workspaces, animations, and built-in shortcuts without disabling SIP or maintaining skhd.
tags: [Comparisons]
---

If you're on a work Mac with MDM, turning off System Integrity Protection isn't even an option. And even on a personal Mac, booting into Recovery Mode, partially disabling SIP, editing `sudoers`, and waiting for a fix whenever a macOS point update breaks yabai's scripting addition gets annoying pretty quickly.

yabai is what got a lot of us into tiling on macOS in the first place, and plenty of people still like it. These days, though, you don't really need to deal with SIP to get a fast tiling setup.

## Everything works with SIP on

yabai does tile windows with SIP left enabled (using BSP, Stack, or Floating inside regular macOS Spaces), but most of the features people actually want are behind its scripting addition. Leaving SIP on means losing instant Space switching without macOS's slow slide animation, window animations, creating and moving Spaces, sticky windows, and window transparency.

Rift never asks you to touch SIP. You install it via Homebrew (as a signed app bundle so upgrades don't keep breaking your Accessibility permission), allow Accessibility once, and you're done. Rift doesn't even ask for Input Monitoring permission. Because Rift runs virtual workspaces inside your existing Spaces, switching workspaces is instant, smooth animations work with SIP on, and keeping **Displays have separate Spaces** enabled means fullscreen on one monitor still works without blacking out your second screen.

## No skhd, no shell-script glue

With yabai, shortcuts aren't included, so almost everyone ends up installing `skhd` (or something similar) and maintaining a `yabairc` shell script alongside `skhdrc`. That's fine if you enjoy wiring scripts together, though keeping two background tools in sync is extra work when you just want your keys to reload cleanly.

Rift includes its own shortcuts, binding modes (like a Vim-style resize mode), and a hot-reloading TOML config in one app. You also get a native Settings window (`rift --settings`, or from the menu bar) where you can search settings, record shortcuts, build app rules, and turn on automatic Homebrew updates without touching a config file unless you want to.

If you do like scripting or running a custom status bar, `rift-cli` is super fast (one of my biggest gripes with other Mac window managers was how sluggish their CLI was) and streams live workspace and window events to SketchyBar or StableBar without polling. And if you used JankyBorders with yabai and noticed it eating RAM when inactive borders were on, [riftborders](https://github.com/acsandmann/riftborders) reads JankyBorders configs directly and is way lighter.

## More than just BSP

If your brain is already wired for yabai's binary splits, Rift has a full [BSP layout](/layouts/bsp/) (plus an option to split along the longer side of a tile so narrow windows don't keep getting sliced vertically).

The nicer part is you aren't stuck with BSP everywhere. Once you have five windows open on a laptop screen, BSP splits get cramped fast. In Rift, every workspace picks its own layout, so you can keep [BSP](/layouts/bsp/) or [Traditional](/layouts/traditional/) on an external monitor, run [Master Stack](/layouts/master-stack/) for coding, put browsers and docs in niri-style [Scrolling](/layouts/scrolling/) so windows stay wide and slide horizontally, or group messaging apps together in [Stack](/layouts/stack/).

## Small Mac annoyances that just work

A few everyday things stop needing workarounds in Rift. Native tabs in Finder and Terminal stay cleanly inside one tile instead of misbehaving and forcing you to float those apps. Rift also ships opt-in trackpad swipes (for switching workspaces, scrolling columns, and opening its [Overview](/guides/overview/), where you can drag windows across workspaces and displays), drag-and-drop previews when moving tiles by hand, **Fn**-drag moving and resizing from anywhere inside a window, and saved layouts you can restore from the menu bar. And because Rift auto-updates itself in the background through Homebrew once you're idle for a few minutes, staying current doesn't turn into a weekend chore.

Unless you specifically need to script native macOS Mission Control Spaces themselves (creating, destroying, or reordering Spaces) or you can't live without window transparency, there's not much reason to deal with SIP, `skhd`, and shell scripts anymore. Rift gives you the speed yabai users care about with way less setup and way fewer things that can break.

Stop yabai first (`yabai --stop-service`) so they aren't both trying to move the same windows, then grab Rift from the [installation guide](/installation/).
