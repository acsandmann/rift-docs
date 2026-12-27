---
title: Installation
description: Install Rift, allow access to your windows, and manage the background service.
---

Rift runs on Apple silicon and Intel Macs. Install both tools from the same release. `rift` manages your windows and `rift-cli` lets you control it from Terminal.

Before you start, open **System Settings > Desktop & Dock**. Under **Mission Control**, turn on **Displays have separate Spaces**. Log out and back in if macOS prompts you.

## Install with Homebrew

Run this command in Terminal, then [start Rift](#start-rift).

```sh
brew install acsandmann/tap/rift
```

## Install from a release archive

Download the universal macOS archive from [Rift releases](https://github.com/acsandmann/rift/releases). Open it in Finder to extract it. In Terminal, change to the folder containing both tools. If `/usr/local/bin` is on your `PATH`, you can install them there.

```sh
sudo mkdir -p /usr/local/bin
sudo install -m 755 rift rift-cli /usr/local/bin/
```

Run `command -v rift rift-cli`. You should see a path for each tool.

## Start Rift

Start Rift in the background. The first time you run this command, Rift installs the service for your account. You can close Terminal afterward.

```sh
rift service start
```

## Give Rift Accessibility access

Rift needs permission to focus, move, and resize windows. Choose **Open System Settings** in the prompt and follow the instructions for the pane Rift opens under **Privacy & Security**.

- In **Accessibility**, turn on Rift.
- If Rift directs you to **System & App Protection Override**, add Rift there. This permission lets Rift control your Mac, so grant it only if you trust the installed copy.

Rift waits for access and continues when you grant it. If you dismissed the prompt, click **Rift** in the menu bar and choose **Rift needs macOS permission to move windows** to open it again.

## Verify the install

```sh
rift-cli query displays
```

If you see your displays listed in JSON, you’re ready to [arrange two windows](/quick-start/#arrange-two-windows). If the command can’t connect, see [Troubleshooting](/guides/troubleshooting/).

## Update Rift

If you installed Rift with Homebrew, open its settings, choose **About** and click **Check for Updates…**. Rift can also update itself automatically. See [Keep Rift up to date](/guides/updates/), which covers Terminal and release archives too.

## Stop Rift

Run `rift service stop` to stop Rift for now. Run `rift service start` to use it again.

To remove the background service, stop it first, then run `rift service uninstall`. If you installed Rift with Homebrew, you can then remove the tools with `brew uninstall rift`.
