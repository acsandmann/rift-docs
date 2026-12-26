---
title: Rift vs. Amethyst
description: Rift and Amethyst both tile Mac windows automatically. Compare their layouts, workspaces, and settings.
date: 2026-11-27
excerpt: Pick a layout and let it run, or shape it yourself.
tags: [Comparisons]
---

Amethyst and Rift are both easy to start with. Install either one, allow Accessibility access, and your windows line up. Both have a settings window, so you can go a long way without opening a text file.

What sets them apart is how much of the arrangement is yours.

## Layouts

Amethyst follows xmonad. You pick a layout and it decides where every window goes. There are more than a dozen, including three columns, and layouts made for very wide displays. You can write your own in JavaScript.

Rift has six. Master Stack works most like Amethyst’s default, Tall, with one large window and the rest beside it. In Traditional, you make the arrangement yourself: put two windows in a group, turn the group on its side, and move it as one. Scrolling keeps windows wide and lets the row run off the screen.

If you know Amethyst’s layouts by name, you may miss a few. [See Rift’s six](/blog/choose-a-window-layout/).

## Getting around

Amethyst’s main shortcuts move you through windows in order, clockwise or counterclockwise.

Rift goes by direction. **Option–H** is always the window on the left, however many are open.

## Workspaces

Amethyst uses macOS Spaces, and it can throw a window from one to another with a shortcut.

Rift adds workspaces inside each Space. Your windows change and the desktop doesn’t slide. Each workspace remembers its layout, so Code can be Master Stack while Reading scrolls.

## Settings

Both save to a file, YAML for Amethyst and TOML for Rift. If you want to script your windows, Rift also has a command-line tool, `rift-cli`, that can move them, list them, and report changes as they happen.

## Which one?

**Choose Amethyst** if you want to pick a layout and forget about it, or have a very wide display to fill.

**Choose Rift** if you want to arrange windows yourself, move by direction, or keep several workspaces on one desktop.

The [quick start](/quick-start/) needs only two windows. Quit Amethyst first so the two don’t move the same ones.

*Amethyst details are from its [README](https://github.com/ianyh/Amethyst), checked in December 2026.*
