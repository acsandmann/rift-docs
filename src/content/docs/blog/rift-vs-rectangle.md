---
title: Rift vs. Rectangle
description: Why snapping windows by hand with Rectangle still leaves you tidying up all day, and how Rift automates layouts, workspaces, and mouse controls on macOS.
date: 2026-11-27
excerpt: Rectangle makes placing windows by hand faster. Rift takes care of the whole screen automatically when windows open, close, and resize.
tags: [Comparisons]
---

Rectangle (and Apple's built-in snapping in macOS Sequoia) is great when you only have two windows open. Left half for your editor, right half for your browser, done.

The annoying part shows up as soon as you open a third window. Terminal opens right on top of your browser, so you snap Terminal to the bottom right, click the browser, snap it to the top right, close Terminal five minutes later, and now your browser is stuck in a little quarter-screen box until you snap it back to the right half. Rectangle makes each snap quick, so you barely notice how many times a day you're still moving the exact same boxes around.

## Automatic tiling instead of constant tidying

Rift handles the layout for you instead of waiting for you to snap each box. When you open Terminal next to your editor and browser, the existing windows slide over by themselves, and closing it gives that space right back. If you resize one window by dragging an edge or pressing **Option–Shift–Equal**, the tiles beside it resize along with it so nothing overlaps.

If you turn animations on in Settings, windows glide smoothly into their new spots instead of jumping abruptly.

## Workspaces instead of stacking windows on top of each other

Rectangle only knows about the windows currently in front of you. Once you have an editor, terminal, browser, Slack, Mail, and Spotify open, you end up piling windows on top of each other in the left half and tapping **Command–Tab** trying to remember where everything is.

Rift adds instant virtual workspaces inside your current macOS desktop. Put coding on **Option–0**, browser and docs on **Option–1**, chat on **Option–2**, and flip back to your previous workspace with **Option–Tab** (or a three-finger trackpad swipe if you turn gestures on). There's no slow sideways macOS Space animation when you switch. You can also set up [app rules](/guides/app-rules/) in Rift's Settings window so apps open on the right workspace automatically and small tools like Calculator float by themselves.

## You still get your mouse and floating windows

A lot of Rectangle users avoid tiling window managers because they think they'll lose mouse controls or get stuck editing text files just to float a tiny popup.

Rift doesn't take any of that away. Press **Option–Shift–Space** and any window floats freely at whatever size you want; press it again to put it back. You can still drag a tiled window by its title bar onto another tile (Rift shows a drop preview so you can see whether dropping it will swap or split), and holding **Fn** lets you left-drag to move or right-drag to resize from anywhere inside a window without aiming for a skinny border.

If you want a normal overlapping desktop on a Space for a meeting or a design app, press **Option–Z** and Rift pauses tiling on that Space (Spaces actually start untiled by default until you toggle them on, unless you set `default_disable = false`). You can also leave a whole workspace in the [Floating](/layouts/floating/) layout, save favorite window arrangements in the menu bar to restore later, and change shortcuts, gaps, gestures, and layouts visually in Rift's Settings window (`rift --settings`).

## Better on a laptop screen too

Manual halves and quarters get cramped quickly on a laptop as soon as three or four windows are open. Rift gives you six layouts and lets each workspace pick its own. [Master Stack](/layouts/master-stack/) keeps one main window large on the left with supporting windows stacked on the right. [Scrolling](/layouts/scrolling/) puts full-size windows on a horizontal strip that slides past the edges of the screen (which feels great with trackpad swipes and animations turned on), so you can keep six windows wide and readable without shrinking them down. [Traditional](/layouts/traditional/), [BSP](/layouts/bsp/), [Stack](/layouts/stack/), and [Floating](/layouts/floating/) are all built in as well, and the whole thing is free and open source (workspaces, app rules, saved layouts, and all).

Once you spend a couple days letting Rift handle your windows automatically, going back to snapping halves and quarters by hand feels weirdly tedious. Give Rift ten minutes with the [quick start](/quick-start/). You can leave Rectangle installed while you test (just avoid overlapping shortcuts) and toggle Rift off on any Space with **Option–Z**.
