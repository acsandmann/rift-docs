---
title: Save and restore a layout
description: Save an arrangement of windows and return to it on one workspace or across displays.
---

When you have your windows just where you want them, save the arrangement. For example, keep a writing layout with a wide document beside a narrow reference window. You can rearrange them for a call and return to the saved layout afterward.

A saved layout records window placement. Save your documents separately. Rift matches windows that are open when you restore the layout. It won’t launch apps or reopen closed documents.

## Save a workspace arrangement

1. On the workspace you want to save, open two windows and adjust their sizes.
2. Open the [Rift menu](/configuration/#open-settings) and choose **Saved Layouts > Save Layout As…**.
3. Give the layout a name you’ll recognize, such as **Writing**. Use the [layouts folder](/reference/configuration/ui/#setting-settings-ui-menu_bar-layout_folder) so the file appears in the restore menus.
4. Resize one of the windows. Choose **Saved Layouts > Restore Workspace**, then choose **Writing** to bring back the arrangement.

The workspace that was active when you saved the file is restored into the workspace you’re using now. Check the destination before you restore. To keep the current arrangement too, save it under a different name first.

## Save and restore from Terminal

Keep Terminal on the workspace you want to save. Use a new filename for each arrangement. These commands use the default layouts folder.

```sh
mkdir -p "$HOME/.config/rift/layouts"
rift-cli execute save-layout "$HOME/.config/rift/layouts/Writing.ron"
```

After you move or resize the windows, run the following command on the destination workspace.

```sh
rift-cli execute load-layout "$HOME/.config/rift/layouts/Writing.ron"
```

## Choose how much to restore

Add `--scope` to `load-layout` to restore more than one workspace. Start with the smallest scope that covers your changes.

| Scope | What changes |
| --- | --- |
| `workspace` (default) | The active Rift workspace |
| `space` | All Rift workspaces on the current macOS Space, in order |
| `displays` | The current Spaces on displays that match the saved arrangement |

For example, to restore all workspaces on the current Space, choose **Saved Layouts > Restore Space** or run this command.

```sh
rift-cli execute load-layout --scope space "$HOME/.config/rift/layouts/Writing.ron"
```

## Update the master layout

Rift keeps its master layout in `~/.rift/layout.ron`. Choose **Saved Layouts > Update Master Layout** to replace it with the current arrangement. Keep named files for arrangements you want to return to later.

With `rift-cli execute load-layout --master`, Rift looks up the current workspace by its position in the saved Space. To restore the master layout across displays, choose **Restore Master Layout on All Displays** in the same menu.

## If a window is missing

- Reopen the app and document, then restore again. A window with no live match can’t be placed. Windows absent from the file keep their workspace assignment and floating state.
- If **Restore Space** fails, compare the current workspace count with the count when you saved. They must match. You can still try **Restore Workspace** for one arrangement.
- If a file doesn’t appear in the menu, check its `.ron` extension and the configured layouts folder. You can also [load a file by path](/reference/cli/execute/other/#load-layout).
