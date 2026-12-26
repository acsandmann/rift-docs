---
title: Rift vs. AeroSpace
description: Rift and AeroSpace are both tiling window managers for Mac. Compare their layouts, workspaces, macOS tabs, and settings.
date: 2026-11-27
excerpt: The same shortcuts under your fingers. Different ideas about Spaces, layouts, and settings.
tags: [Comparisons]
---

Your fingers won’t notice the difference at first. In both apps, **Option–H** goes left, **Option–Shift–H** moves a window left, and **Option–Tab** takes you back to the last workspace. Neither asks you to turn off System Integrity Protection.

The differences are in what happens around those keys.

## Spaces

AeroSpace replaces Spaces with workspaces of its own. Its guide suggests keeping one Space on each display and leaving the rest of Mission Control alone. It also recommends turning off **Displays have separate Spaces**, unless you use full screen with more than one display.

Rift’s workspaces live inside your Spaces, so you can keep both. Tile one Space and leave another as it is. **Displays have separate Spaces** has to be on, and that’s also what lets an app fill one display while you work on the other.

## Layouts

AeroSpace arranges windows in a tree, like i3. Any part of the tree can be tiles or an accordion, where windows overlap and you flip through them.

Rift’s Traditional layout is a tree too, and it can stack windows the same way. There are five more: BSP, Master Stack, Scrolling, Stack, and Floating. Each workspace picks its own. [See all six](/blog/choose-a-window-layout/).

## Tabs

In Rift, a Finder window with four tabs takes one place in the layout. AeroSpace doesn’t support macOS tabs yet. It’s on the [list of work](https://github.com/nikitabobko/AeroSpace#project-status) for version 1.0.

## Settings

Both apps read a TOML file, and both come with a command-line tool.

AeroSpace stops there on purpose. Its [project values](https://github.com/nikitabobko/AeroSpace#project-values) rule out a settings window, and animations too. Rift has both. Animations are off until you turn them on.

## Private APIs

AeroSpace sticks to Apple’s public APIs, with a single exception, so that macOS updates are less likely to break it. Rift uses more private APIs. That’s how it can work with Spaces, and it’s a fair reason to prefer AeroSpace.

## Which one?

**Choose AeroSpace** if you want i3 on a Mac, don’t use Spaces, and like your whole setup in one text file.

**Choose Rift** if you use Spaces, full screen, or tabs, or want more than one kind of layout.

You can [install Rift](/installation/) without removing AeroSpace. Quit one before you start the other, since they use the same shortcuts.

*AeroSpace details are from its [guide](https://nikitabobko.github.io/AeroSpace/guide) and README, checked in December 2026.*
