---
title: Rift vs. AeroSpace
description: Why people switch from AeroSpace to Rift on macOS, covering multi-monitor fullscreen, animations, scrolling, native tabs, performance, and settings.
date: 2026-11-27
excerpt: I started Rift because AeroSpace felt sluggish and wouldn’t let me fullscreen a window on one monitor without blacking out the other.
tags: [Comparisons]
---

I built Rift because I was using AeroSpace every day and kept running into two things that bugged me. Performance wasn't great on my Mac, and I couldn't put a window into native macOS fullscreen on one monitor (mostly for watching soccer games) without my other display turning black.

A lot of people who switch from AeroSpace tell me they ran into the same stuff, or they came over from niri or Hyprland on Linux, tried AeroSpace first, and felt like it was missing too much. The nice part is your muscle memory carries straight over. **Option–H** focuses left, **Option–Shift–H** moves a window left, **Option–Tab** goes back to your last workspace, and neither app makes you turn off System Integrity Protection.

## Fullscreen and keeping macOS Spaces

AeroSpace basically wants you to ditch macOS Spaces and turn off **Displays have separate Spaces**. If you turn that off, native fullscreen on one monitor blacks out your second monitor, and you also lose the menu bar on secondary displays.

Rift is built to run with **Displays have separate Spaces** turned on. Its virtual workspaces live inside each Space, so you can fullscreen a video or a Zoom call on one screen and keep tiling on the other like normal. You can also turn tiling on or off per Space with **Option–Z** (Spaces actually start untiled by default until you toggle them on, or you can set `default_disable = false` to tile everything automatically). If you keep one messy Space around for Keynote or Figma, Rift just leaves it alone.

## Animations, scrolling, and per-workspace layouts

AeroSpace only gives you i3-style trees and accordions, and it rules out window animations on purpose. On Reddit and in the Rift chat, animations and layouts are probably the biggest reasons AeroSpace users end up switching.

Rift has six layouts ([Traditional](/layouts/traditional/), [Scrolling](/layouts/scrolling/), [Master Stack](/layouts/master-stack/), [BSP](/layouts/bsp/), [Stack](/layouts/stack/), and [Floating](/layouts/floating/)), and every workspace can use a different one. That sounds small until you actually try it. Putting your editor in [Master Stack](/layouts/master-stack/) on a big desk monitor while keeping your browser in niri-style [Scrolling](/layouts/scrolling/) on a laptop screen (so opening a fifth window doesn't squish everything into skinny strips) is way nicer than forcing one i3 tree everywhere.

Window animations are off by default (`animate = false`), and turning them on in Settings gives you smooth motion when windows move or scroll, which helps a lot when you're trying to track where a window just went.

## Everyday Mac stuff

A bunch of smaller things also make Rift feel less like you're fighting macOS. Native tabs in Finder and Terminal sit cleanly in one tile instead of breaking the layout or needing workarounds. Trackpad gestures work for switching workspaces, scrolling columns, and opening Rift's [Overview](/guides/overview/), where you can drag windows between workspaces and even across monitors. You can still drag a tile onto another tile with a drop preview to swap or split it, or hold **Fn** to move and resize from anywhere inside a window. If you're used to AeroSpace's shared workspaces across displays, Rift supports that too under `global` workspace mode alongside per-display workspaces.

Rift also has a real Settings window (`rift --settings`, or from the menu bar) with search, a shortcut recorder, visual app rules, and built-in Homebrew auto-updates, whereas AeroSpace rules out a GUI settings window completely. Everything still backs onto a clean, hot-reloading TOML file if you prefer dotfiles, and installing through Homebrew uses a signed app bundle so upgrades don't keep wiping your Accessibility permission.

AeroSpace avoids undocumented Apple APIs on principle, which sounds safer on paper, except the private APIs Rift uses are what macOS itself and the Accessibility layer are already built on top of. Using them is why Rift feels so much snappier, keeps CPU usage noticeably lower, and lets Spaces, native tabs, and smooth animations actually work together without forcing you to give up half of macOS.

You don't even have to uninstall AeroSpace to try Rift. Just quit AeroSpace first so they aren't both grabbing the same shortcuts, then follow the [installation guide](/installation/).
