---
title: "Rift vs. yabai: macOS Window Managers Compared"
description: Compare Rift and yabai on layouts, shortcuts, macOS integration, and setup.
date: 2026-11-27
excerpt: Compare Rift’s choice of layouts and settings with yabai’s scriptable, BSP-based approach to managing windows on macOS.
tags: [Comparisons, macOS]
---

[Rift](https://github.com/acsandmann/rift) and [yabai](https://github.com/asmvik/yabai) both automate window placement on macOS. Rift offers a selection of layout styles and a Settings interface; yabai is a scriptable manager built around binary space partitioning. The right choice depends on the workflow you want to maintain.

## Layouts

Rift offers traditional splits, BSP, master-stack, stack, and scrolling columns. Its [layout guide](/rift-docs/layouts/) shows what each one does. Yabai’s central tiling model is BSP: windows are arranged by recursively splitting available space. Its [manual](https://github.com/asmvik/yabai/blob/master/doc/yabai.asciidoc) describes its commands and configuration.

If you already like BSP, both are worth trying. If you want to switch between substantially different layout styles, Rift provides several built in.

## Setup and customization

Rift has a graphical Settings interface, a TOML config, and a CLI. Its installation guide requires Accessibility access and the macOS **Displays have separate Spaces** setting. Rift does not require disabling System Integrity Protection (SIP).

Yabai is configured through commands and scripts. Its documentation distinguishes ordinary use from features that require additional setup, including SIP changes for certain capabilities. Check the [yabai installation instructions](https://github.com/asmvik/yabai/wiki/Installing-yabai) for the current requirements of the features you need; it would be misleading to say every yabai feature requires disabling SIP.

## Which should you choose?

Try Rift if you want multiple layout models, trackpad workspace gestures, or an interface for changing settings. Try yabai if its scripting model and BSP workflow fit your setup. For either tool, check compatibility with your macOS version and your most important apps before investing in a large configuration.

[Install Rift](/rift-docs/installation/) or read the [yabai documentation](https://github.com/asmvik/yabai/wiki) to compare the current setup steps.
