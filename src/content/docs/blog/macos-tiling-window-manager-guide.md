---
title: What is a tiling window manager?
description: What a tiling window manager does on macOS, how it differs from Sequoia’s built-in snapping, and why Rift fits normal Mac workflows without turning off SIP.
date: 2026-11-27
excerpt: Why overlapping windows create constant busywork on a Mac, what changes with automatic tiling, and how to try Rift in two minutes.
tags: [Guides]
---

Normally on macOS, windows pile on top of each other like loose paper on a desk. You drag an editor left, resize Safari on the right, open Terminal on top of Safari, shove both out of the way, close Terminal, and then drag Safari back to where it was two minutes ago. You barely notice how much time you spend doing that until you stop.

A tiling window manager skips overlapping windows by default and splits your screen into tiles that resize themselves as you work. Whenever you open another window the rest slide over to make room, and when you close it they fill the gap back in instead of leaving half your wallpaper showing.

## How this differs from macOS Sequoia snapping

macOS Sequoia added edge snapping and a few Window menu shortcuts, and apps like Rectangle have done halves and quarters for years. Those tools snap one window, once, when you ask.

Snap Safari to the right half and open Notes, and Notes still drops right on top of Safari. You have to snap Notes to the bottom right, click Safari, snap Safari to the top right, and then manually expand Safari again once you close Notes. Every window you open or close hands you another small chore.

A tiling window manager keeps track of the whole workspace at once. Whenever a window opens, closes, moves, or resizes, the rest of the screen adjusts on its own.

## What changes once you switch

You stop relying on **Command–Tab** so much. When windows are stacked on top of each other, switching apps is mostly guesswork since half your windows are hidden behind other ones. Once everything has a spot on a workspace, you already know where it is, so you just press **Option–L** to jump to the terminal on the right, or **Option–1** (or a three-finger swipe) to pull up your browser workspace.

Tiling also doesn't mean squishing four tiny boxes onto a laptop screen. Modern tiling managers give you instant virtual workspaces and different layouts for different jobs. In Rift, for example, you can keep an editor and terminal in [Master Stack](/layouts/master-stack/) on one workspace, keep all your messaging apps full-size in [Stack](/layouts/stack/) on another, and browse in niri-style [Scrolling](/layouts/scrolling/), where windows sit in a horizontal strip that slides past the edges of the screen instead of shrinking down.

## Tiling on a Mac without giving up Mac stuff

A lot of Mac users skip tiling window managers because older Mac setups meant disabling System Integrity Protection, installing separate hotkey tools, breaking Finder tabs, losing trackpad gestures, or giving up fullscreen on a second monitor.

Rift was built to avoid all of those compromises. You never turn off System Integrity Protection, so it works on work laptops just as easily as personal Macs, and Homebrew upgrades keep your Accessibility permission intact (with optional automatic updates built in). **Displays have separate Spaces** stays on, so fullscreening a video or meeting on one display won't black out your second screen, and native tabs in Finder and Terminal stay cleanly inside one tile.

You keep your mouse and floating windows too. Press **Option–Shift–Space** to float any window (Calculator, a quick preview, a popup), or add [app rules](/guides/app-rules/) in Rift's Settings window (`rift --settings`) so dialogs and utility apps float automatically. Press **Option–Z** to turn tiling off on an entire macOS Space whenever you want a regular overlapping desktop. Trackpad gestures, drag-and-drop previews, **Fn**-drag moving and resizing from anywhere inside a window, and optional smooth animations are all built in.

## Try it with two windows

Rift is free, open source, and you don't have to change your whole workflow to see if tiling works for you. If you want to get a feel for the layouts before installing anything, there's an interactive demo right on the [homepage](/).

1. Follow the [installation guide](/installation/) (`brew install acsandmann/tap/rift` and `rift service start`) and allow Accessibility access.
2. Put a browser and Terminal on the same desktop and press **Option–Z** (Rift starts with Spaces off until you toggle them on). Both windows immediately fill the screen side by side.
3. Open a third window and watch the first two make room. Move focus with **Option–H** and **Option–L**, move the active window with **Option–Shift–H**, or float it with **Option–Shift–Space**.

Press **Option–Z** again any time you want Rift out of the way on that Space. Once you try it for an afternoon, going back to dragging window corners by hand feels surprisingly slow. From there, check out the [quick start](/quick-start/) or look through [all six layouts](/blog/choose-a-window-layout/).
