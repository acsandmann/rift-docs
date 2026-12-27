---
title: Keep Rift up to date
description: Update Rift from its settings, or let it download, install and restart into new versions by itself.
---

Rift can update itself when you installed it [with Homebrew](/installation/#install-with-homebrew). Automatic updates are off until you turn them on.

In-app updates start with Rift 0.9.6. If you have an earlier version, [update from Terminal](#update-from-terminal) once to get them.

## Check for an update

1. Click Rift in the menu bar, choose **Settings…**, then choose **About**. If Rift isn’t in your menu bar, [turn on its indicator](/configuration/#open-settings) first.
2. Click **Check for Updates…**. If there’s a new version, click **What’s New** to read about it.
3. Click **Update**. You can keep working while Rift downloads and installs it.
4. Click **Restart Rift** to start using the new version.

The restart button appears when Rift runs as the [background service](/installation/#start-rift) and you opened settings from the menu bar. Settings opened with `rift --settings` in Terminal can’t restart Rift. Run `rift service restart` instead.

## Turn on automatic updates

In settings, choose **General** and find **Updates**. Each switch needs the one above it.

| Switch | What Rift does | What’s left for you |
| --- | --- | --- |
| **Automatically download updates** | Checks every six hours and downloads new versions | Install and restart |
| **Automatically install updates** | Also installs them in the background | Restart |
| **Automatically restart after updates** | Also restarts once you’ve been away from your Mac for five minutes | Nothing |

Automatic restarts also need the background service.

To set this in your configuration file, change these values in the `[settings]` table. Leave out the steps you’d rather do yourself.

```toml
[settings]
auto_download_updates = true
auto_install_updates = true
auto_restart_after_updates = true
```

### Keep your layout after a restart

Turn on **Persist state between restarts**, also in **General**. Rift then saves your layout when it quits and restores it when it starts. Rift offers to turn this on when you choose automatic restarts.

## Finish an update from the menu bar

A small symbol beside your workspaces in the menu bar means an update is waiting. Click it to see what’s next.

- **Install Update** installs the version Rift downloaded. With the background service, Rift then restarts right away.
- **Restart to Update** starts the version that’s already installed.

## Update from Terminal

With Homebrew, run these commands.

```sh
brew update
brew upgrade rift
rift service restart
```

If you installed Rift from a release archive, **View Release** in **About** opens the download page. [Replace both tools](/installation/#install-from-a-release-archive), then run `rift service restart`.

## If an update doesn’t work

- **The switches are dimmed.** Rift wasn’t installed with Homebrew, or the switch above is off. For automatic restarts, quit Rift, run `rift service start`, then open settings from the menu bar rather than Terminal.
- **“Homebrew doesn’t have version … yet.”** The release is newer than the Homebrew formula. Try again in a few minutes. Automatic updates try again after an hour.
- **Windows stop moving after an update.** [Check Accessibility access](/installation/#give-rift-accessibility-access).
