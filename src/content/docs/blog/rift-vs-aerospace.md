---
title: "Rift vs. AeroSpace: Choosing a macOS Tiling Window Manager"
description: Compare Rift and AeroSpace by layouts, workspaces, macOS integration, and configuration.
date: 2026-11-27
excerpt: Rift and AeroSpace both bring keyboard-driven tiling to macOS. Here is how their approaches differ and which questions to ask before choosing.
tags: [Comparisons, macOS]
featured: true
---

[Rift](https://github.com/acsandmann/rift) and [AeroSpace](https://github.com/nikitabobko/AeroSpace) are open-source tiling window managers for macOS. Both appeal to people who would rather navigate windows with a keyboard than continually drag them into place. Their choices around layouts and the desktop experience are different.

## The short answer

Choose Rift if you want to try several layout styles, including scrolling columns and master-stack, while working with macOS Spaces and native tabs. Consider AeroSpace if an i3-like tree and its workspace model are what you want, especially if you already know the i3 way of organizing windows.

## Layouts and controls

Rift includes traditional horizontal and vertical groups, BSP, master-stack, stack, and scrolling layouts. You can also float windows. Its [layout overview](/rift-docs/layouts/) explains the tradeoffs. AeroSpace describes itself as an i3-like manager; its [guide](https://nikitabobko.github.io/AeroSpace/guide) covers its tree, layouts, and commands.

Both can be configured for keyboard navigation. Try the default controls first: the important question is whether the way each tool arranges and moves windows feels natural to you.

## Workspaces and macOS

AeroSpace implements its own virtual workspaces; its guide explains how inactive workspace windows are moved outside the visible area. Rift has [virtual workspaces](/rift-docs/guides/workspaces/) too, and is designed to work with macOS Spaces. Rift requires **Displays have separate Spaces** to be enabled. Its author originally built it in part to use fullscreen on one display while working on another.

Rift also documents native window tabs and animated transitions. Test the specific apps, displays, and fullscreen workflows you use: macOS window behavior varies between applications.

## Configuration and getting started

Rift offers Settings as well as a TOML configuration file, and supports hot reloading. AeroSpace documents a TOML-based configuration and command interface. Neither choice requires you to recreate an entire setup on day one.

Start with [Rift’s quick start](/rift-docs/quick-start/) or the [AeroSpace guide](https://nikitabobko.github.io/AeroSpace/guide), then compare how each handles your real daily workspace. These projects evolve, so consult their current documentation for details.
