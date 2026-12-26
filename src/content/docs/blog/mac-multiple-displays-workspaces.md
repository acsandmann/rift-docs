---
title: Two displays, one Mac
description: Set up Rift workspaces on more than one Mac display, and choose whether displays switch together or separately.
date: 2026-11-27
excerpt: Switch what’s on one display and leave the other exactly as it was.
tags: [Guides]
---

Keep a call open on your MacBook while you move between projects on the big display. With Rift, each display has its own workspaces. Switch one and the other stays where it is.

## Turn on one setting first

Open **System Settings > Desktop & Dock**. Under **Mission Control**, turn on **Displays have separate Spaces**, then log out if macOS asks you to. Rift needs this to work with each display.

It also means an app can go full screen on one display while you keep working on the other.

## What’s the difference between a Space and a workspace?

A Space is a macOS desktop, the kind you see in Mission Control. A workspace is a group of windows that Rift shows or hides inside a Space.

Switching workspaces doesn’t slide the whole desktop across. Your windows change and everything else stays put. You start with four on each display.

## Move things across

These commands go to the display on the right. Use `left`, `up`, or `down` for the others.

```sh
# Go there
rift-cli execute display focus --direction right
# Take this window with you
rift-cli execute display move-window --direction right
# Take the whole workspace
rift-cli execute display move-workspace --direction right
```

They have no shortcuts until you choose some. Run `rift --settings` and add them under **Keyboard**.

## Or share one set

You can have both displays draw from a single list instead. Go to workspace 2 and Rift takes you to whichever display is showing it.

Run `rift --settings`, choose **Workspaces**, and turn off **Displays have separate workspaces**. In this mode a workspace can also prefer a display, so Code goes to the big one whenever it’s connected.

## If you see a sliver of a window

macOS doesn’t let an app hide a window completely, so Rift tucks the ones you’re not using just past the edge of the display. If another display sits right there, a hidden window can show up on it.

Open **System Settings > Displays > Arrange** and leave a corner of each display clear. [See which arrangements work](/guides/workspaces/#arrange-displays-in-macos).
