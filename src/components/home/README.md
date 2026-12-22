# Rift homepage

`HomeHero.astro` adapts Starlight’s Hero slot for the root splash page and delegates to Starlight’s standard Hero everywhere else. The theme still owns the header, navigation, page shell, search, and footer. Homepage styles are component-scoped; the two shell rules are gated by `.rift-home`.

`Homepage.astro` owns product copy and installation. `Layouts.astro` uses the custom element in `desktop.ts` to simulate six layouts with eight illustrated apps. All six layouts are visible alongside the desktop or above it on narrow screens. Arrow keys on the layout buttons preview each arrangement. With a window focused, the left and right arrows cycle focus and Shift + arrow swaps windows. The first drag hint disappears on interaction. Studio, Research, and Inbox have separate window lists, layouts, and focus. Switch with the workspace strip, the simulated Rift menu, a horizontal trackpad gesture, or Option + 1–3. Send a window by dragging it to the strip, using Move, Shift-clicking its destination, or pressing Option + Shift + 1–3. These numbers follow the example in the workspaces guide. Each app has one window. The Dock follows that window or reopens it in the current workspace. The Dock and Stackline tabs share window focus. The menu follows `src/ui/menu_bar.rs`. The Settings panel controls the demo Dock and Stackline. Saved Layouts keeps one named snapshot and a master snapshot in page memory. Reload and Quit affect only the demo. Stackline follows `cgs/src/ui/tabs/bar.rs` with a horizontal 28-point strip, draggable tabs, and hover close buttons. No client framework or animation library is needed.

The desktop simulates an Alpine photo journal. Selecting a filmstrip thumbnail fetches its full-size WebP and changes the cover shown in the simulated build output. With Photos focused, use [ and ] to browse. Delete closes the focused window and the Dock reopens it. The simulated menu bar and Option + Z control the arrangement. Free windows can be dragged within the desktop.

Links use `import.meta.env.BASE_URL`. Verify the homepage with `SITE_BASE=/` for the release docs and `SITE_BASE=/latest` for the main-branch docs. The two installation actions have homepage-specific analytics attributes.


## Desktop artwork

`MacWindow.astro` draws the window interiors. The toolbars and app contents are illustrative. The surrounding buttons in `Layouts.astro` handle focus, reordering, and the Dock. Finder is a floating preview with sample folders.

The WebP files under `public/desktop` include the Sonoma desktop picture and macOS icons rendered locally via AppKit and CoreTypes. The photograph in Photos is [Lago di Braies](https://images.unsplash.com/photo-1470770841072-f978cf4d019e). The other filmstrip images are [Yosemite](https://images.unsplash.com/photo-1472396961693-142e6e269027), [mountains](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b), [a boat on the lake](https://images.unsplash.com/photo-1501785888041-af3ef285b470), and [a lakeside village](https://images.unsplash.com/photo-1470770903676-69b98201ea1c). All images are served locally.
