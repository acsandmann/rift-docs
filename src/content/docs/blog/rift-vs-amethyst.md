---
title: Rift vs. Amethyst
description: "Moving from Amethyst to Rift on macOS: directional focus, instant virtual workspaces, per-workspace layouts, smooth animations, and trackpad gestures."
date: 2026-11-27
excerpt: Amethyst is an easy way to try tiling on a Mac. Rift keeps the simple Settings window and fixes the limits you run into a few weeks later.
tags: [Comparisons]
---

Amethyst is how a lot of people first try tiling on a Mac, and it's easy to see why. You install it, turn on Accessibility, and your windows snap into a Tall layout right away without touching a config file.

Where Amethyst starts feeling clunky is once you actually live in it every day.

## Directional focus instead of cycling

Amethyst follows xmonad, so it keeps your windows in an ordered list and cycles focus clockwise or counterclockwise. With two windows open you don't notice. With four or five windows split across a screen, you end up tapping the focus shortcut two or three times waiting for focus to land on the window you were already looking at.

Rift moves by direction. **Option–H** goes left, **Option–J** down, **Option–K** up, **Option–L** right. Add **Shift** and the active window moves that way. After a couple of days you just look at a pane and press the direction toward it without thinking about window order at all.

## Instant workspaces without the macOS Space slide

Amethyst uses native macOS Spaces for workspaces. Whenever you switch desktops or throw a window to another Space, macOS plays its slow sideways slide animation (and even with Reduce Motion turned on, there's still a quick pause before your keyboard responds).

Rift keeps macOS Spaces working (with **Displays have separate Spaces** on, so fullscreen on one monitor won't black out your other screen) and adds virtual workspaces inside each Space. Switching with **Option–1** or a three-finger trackpad swipe happens right away. You can name your workspaces, give them SF Symbols in the menu bar, and open Rift's [Overview](/guides/overview/) whenever you want to see all your workspaces together and drag windows between them.

## Layouts you can mix per workspace

Amethyst gives you a list of fixed presets (Tall, Wide, 3-Column, BSP, plus custom layouts if you want to write JavaScript) and lets you cycle through them. If one of those presets matches what you're doing, great. If you want to group two windows together on one side or stack a few docs into tabs, an algorithmic layout won't let you do it.

If you like Amethyst's Tall layout, Rift's [Master Stack](/layouts/master-stack/) gives you that same main-window-plus-stack setup, with configurable ratios, master count, and shortcuts to promote any side window into the main spot.

The bigger upgrade is mixing all six layouts across your workspaces. You can keep coding in [Master Stack](/layouts/master-stack/), put your browser in niri-style [Scrolling](/layouts/scrolling/) so opening eight windows on a MacBook doesn't squish them into tiny slivers, use [Traditional](/layouts/traditional/) when you want i3-style groups you can stack with **Option–Comma**, keep all your chat apps full-size in [Stack](/layouts/stack/), or leave a design workspace in [Floating](/layouts/floating/). You can also save a window arrangement from the menu bar and restore it later whenever things get messy.

## Still easy to configure, way more room to grow

A big reason people pick Amethyst over terminal-only window managers is wanting a real Settings app. Rift has one too (`rift --settings`, or from the menu bar), with search, a shortcut recorder, visual app rules, per-workspace layouts, and automatic Homebrew updates built in (plus a signed Homebrew app bundle so upgrades keep your Accessibility permission).

The difference is you don't hit a ceiling a month later. Everything saves cleanly to a hot-reloading TOML file, smooth animations and trackpad gestures are built in, dragging tiles shows live drop previews (or hold **Fn** to move and resize from anywhere inside a window), and `rift-cli` gives you fast scripting and live status bar updates for SketchyBar and StableBar. CPU usage stays super low too, so it feels noticeably snappier day to day.

Unless you're on a super-ultrawide and really depend on Amethyst's 3-Column-Middle preset or a custom JS layout you already wrote, Rift is a much better place to land. Quit Amethyst first so both apps aren't moving the same windows, then run through the [quick start](/quick-start/).
