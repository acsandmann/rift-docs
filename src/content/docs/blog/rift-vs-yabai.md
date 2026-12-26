---
title: Rift vs. yabai
description: Rift and yabai are both tiling window managers for Mac. Compare their layouts, shortcuts, and what each needs from System Integrity Protection.
date: 2026-11-27
excerpt: What each one can do with System Integrity Protection on, and how you set it up.
tags: [Comparisons]
---

yabai showed a lot of people that a Mac could tile its windows, and many of the apps that followed learned from it. Rift works with the same Spaces and needs the same Accessibility access. Where they differ is what you have to set up, and what you have to turn off.

## System Integrity Protection

Both apps tile windows with System Integrity Protection on.

yabai can do more if you partly turn it off. Its [wiki](https://github.com/asmvik/yabai/wiki/Disabling-System-Integrity-Protection) lists what that adds: creating, moving, and removing Spaces, window animations, transparency, windows that stay on top, and windows that follow you to every Space.

Rift never asks you to turn it off. Animations work with it on. Rift doesn’t create or rearrange Spaces, though. It gives you workspaces inside them.

## Workspaces

yabai organizes windows with macOS Spaces. Rift adds its own workspaces to each Space, four to begin with. You can name them, give each one a layout, and send windows between them from the keyboard.

## Layouts

yabai splits the screen in two, then splits a half in two, and so on. That’s BSP, and it’s very good at it. A Space can also be a stack or left floating.

Rift has BSP, Stack, and Floating as well. It adds Traditional, which works like i3, Master Stack, which keeps one window large, and Scrolling, which lines windows up in a row. [See all six](/blog/choose-a-window-layout/).

## Shortcuts and settings

yabai is a set of commands. Its settings file is a shell script, and shortcuts come from a second app, usually skhd. If you like to build your own tools, that’s the appeal.

Rift includes its shortcuts, and you can record new ones in Settings. There’s a TOML file if you’d rather write it down, and `rift-cli` for scripts.

## Tabs

In Rift, a Finder or Terminal window with several tabs takes one place in the layout. yabai’s [README](https://github.com/asmvik/yabai#requirements-and-caveats) says these windows don’t behave correctly when you create tabs, and suggests floating them.

## Which one?

**Choose yabai** if you want to script macOS Spaces themselves, and you’re comfortable changing System Integrity Protection to do it.

**Choose Rift** if you want to leave it on, set up shortcuts in one place, or try layouts other than BSP.

Rift takes [one command to install](/installation/). Stop yabai first so the two don’t move the same windows.

*yabai details are from its README and wiki, checked in December 2026.*
