---
title: Quick start
description: Install Rift, tile two windows, and use the keyboard to switch between them or move them.
---

Tile your browser and Terminal side by side, then move between them with the keyboard. No configuration file is needed.

Already installed Rift? [Start Rift](#start-rift) or [try the shortcuts](#arrange-two-windows) if it’s running.

## Install Rift

Open **System Settings > Desktop & Dock**. Under **Mission Control**, turn on **Displays have separate Spaces**. If macOS asks you to log out, log back in before continuing.

If you use Homebrew, open Terminal and run this command. You can also [install without Homebrew](/installation/#install-from-a-release-archive).

```sh
brew install acsandmann/tap/rift
```

## Start Rift

Run this command in Terminal. Rift starts in the background and waits for permission to move windows.

```sh
rift service start
```

Choose **Open System Settings** when prompted, then allow Rift. If you missed the prompt, [open it again from the menu bar](/installation/#give-rift-accessibility-access).

## Arrange two windows

1. Keep Terminal and one browser window on the same desktop, both out of full screen. Minimize any other windows on that desktop.
2. Press **Option (⌥)–Z** to turn on tiling. Skip this step if Rift is already arranging your windows.

The two windows should fill the desktop side by side.

:::tip[Nothing moved?]
Press **Option–Z** once more, in case tiling was already on. If that doesn’t help, run `rift-cli query displays` in Terminal. If it lists your displays, [check window access](/guides/troubleshooting/#windows-are-not-being-managed). If it can’t connect, [check the service](/guides/troubleshooting/#the-terminal-tool-cannot-connect).
:::

## Switch windows, then move one

Click the window on the right. Watch the app name next to the Apple menu as you try these shortcuts in order.

| Press | What happens |
| --- | --- |
| **Option–H** | The app on the left becomes active. Both windows stay in place. |
| **Option–L** | The app on the right becomes active again. |
| **Option–Shift–H** | The active window moves to the left. |

Now click your browser and press **Command–N** to open another window. Rift makes room for it automatically. Close the new window and the other two expand again.

## Turn tiling off

Press **Option–Z** again to stop tiling this desktop. Rift keeps running in the background. You can turn tiling on or off for each macOS desktop, also called a *Space*.

To keep exploring, try the [keyboard shortcuts](/guides/shortcuts/) or [choose a layout](/layouts/).
