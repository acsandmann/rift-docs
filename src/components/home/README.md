# Rift homepage

`HomeHero.astro` adapts Starlight’s Hero slot for the root splash page and delegates to Starlight’s standard Hero everywhere else. The theme still owns the header, navigation, page shell, search, and footer. Homepage styles are component-scoped; the two shell rules are gated by `.rift-home`.

`Homepage.astro` owns product copy and installation. `Layouts.astro` uses the custom element in `desktop.ts` to simulate six layouts with eleven apps. The Layouts chapter shows all six layouts. Workspaces lists the three workspaces, each drawn by `Miniature.astro` as Rift's menu bar item draws it, with the apps inside. Overview has a card further down, not a place in the tour. Dragging a window reveals drop targets beneath the desktop from any chapter. The ellipsis opens movement, reset, layout help and shortcuts. Choose any of the six labeled diagrams directly or use the arrow keys to move through the two-column layout picker. With a window focused, the left and right arrows cycle focus and Shift + arrow swaps windows. The first drag hint disappears on interaction. Code, Research, and Inbox have separate window lists, layouts, and focus. Switch with the workspace list, with the simulated Rift menu, a horizontal trackpad gesture, or Option + 1–3. Send a window by dragging it to the targets beneath the desktop, using Move, or pressing Option + Shift + 1–3. These numbers follow the example in the workspaces guide. Drag the gap between two tiles, or focus it and use the arrow keys, to resize both; double-click it to reset. Each workspace keeps its own `split`, and Traditional, BSP and Master Stack read it through `rectangle()`. Each app has one window, and Photos and Weather start closed. The Dock follows that window or reopens it in the current workspace. The Dock and Stackline tabs share window focus. The menu follows `src/ui/menu_bar.rs`. The Apple, app, File and Window menus are filled in when they open, from `menuItems()` in `desktop.ts`. The Dock and menu bar open the same Settings panel for tiling, layout, Dock and stack tabs. Saved Layouts keeps one named snapshot and a master snapshot in page memory. Reload and Quit affect only the demo. Stackline follows `cgs/src/ui/tabs/bar.rs` with a horizontal 28-point strip, draggable tabs, and hover close buttons. No client framework or animation library is needed.

`Tour.astro` and `tour.ts` present three features beside the live desktop. The laptop starts angled and runs off the bottom of the window just below its Dock, which shows that the page continues without a scroll cue. The page opens on three overlapping windows, which then settle into tiles. Scrolling, clicking the screen or selecting Explore Rift brings it upright. Reduced motion skips the hinge animation.

The desktop then stays pinned for about one and a half screens of scrolling. Each feature holds still for its third of that distance. At a boundary the desktop, the description and the selected tab change together at a fixed pace, whatever the scroll speed. Near a boundary the tab and description lean toward the next feature. Each boundary has some slack so momentum cannot flip the desktop back, and a jump skips the features in between. Each feature shows what its sentence says, with the windows the last one left behind. In Tiling, the cursor in `guide.ts` closes Music and opens it again from the Dock, once, when the desktop has pinned. Layouts switches to Scrolling and moves along the row. In Workspaces the description comes in, ⌥2 is pressed, and the desktop slides to Research. A result always follows its cause. The preview stops changing windows once the visitor interacts.

Scroll values such as `--fold` and `--reveal` are registered in `Homepage.astro` with `inherits: false` and written to the elements that use them. Do not set a per-frame variable on an ancestor of the desktop: that restyles hundreds of nodes on every frame. A pseudo-element that needs one must opt in with `--name: inherit`.

Motion has two easings, set in `Homepage.astro` and read by scripts through `motion.ts`. `--settle` is a critically damped spring for anything a visitor does. `--travel-ease` is slower at both ends, for changes the page makes by itself. Something being dragged has no easing. Start a new movement from wherever the last one is, so a visitor can change their mind partway: `transitionTo()` does this when workspaces switch quickly. Buttons that act on a demo use the `.pill` class; blue text is for links.

Visitors can also choose a feature directly. Manual layout and workspace choices take precedence over previews. On phones, with reduced motion, or in a short viewport, the feature selector works without pinning. `tour_chapter` counts each feature once per load, `tour_select` counts explicit navigation, and `tour_action` tracks the tiling example. Automatic previews do not start a demo session.

The rest of the page scrolls natively. CSS scroll timelines in `Homepage.astro` and `Stackline.astro` fade the hero, bring up blocks marked `data-reveal` and widen the Stackline card. Without support, everything is simply in place. The only background decoration is light from the screens, a blurred copy of the wallpaper at `--screen-light`. `--bleed` holds the space beside the content for full-width sections. The `--lid-edge` and `--deck` colors in `Homepage.astro` give the laptop its Space Black finish.

After the desktop, `Highlights.astro` presents interactive examples.

- `Workspaces.astro` is a gallery of three workspaces, each with its own layout. The order keeps Scrolling away from the end of the tour, which has just shown it. It scrolls sideways natively with snap points. Every slide plays its layout’s own motion when it arrives. In view, the gallery moves through the slides once, with progress in the dots and a pause button. Swiping, selecting a dot or using the arrow keys hands it over to the visitor. Select a window to focus it, use its buttons to close or zoom it, or type a `rift-cli` command in Ghostty. Any of these stops the gallery. `arrange.ts` computes the window positions on the server and in the page.
- `Stackline.astro` groups Ghostty, Safari and Zed in a single tile. Select or drag tabs, use arrow keys to switch, Shift + arrow to reorder, or Delete to close. The bar hides at one window. Reopen closed tabs in reverse order.
- `RulePreview.astro` shows an Add App Rule sheet and a searchable, reorderable rules list. The Safari, Mail and Music buttons load example rules. The sidebar has four of the panes in Rift Settings, with their real labels. Changes stay local to this panel.
- `SavedLayouts.astro` lets visitors drag one window onto another to swap them (or focus one and press Return), name a layout and restore its geometry and window order from page memory.

`OverviewCard.astro` and `SavedLayouts.astro` share one row of cards drawn by `Card.astro`. The Overview card starts on one window and pulls back once, when it comes into view. Select a window to go to it, or drag it to another place; the others make room as it moves. Its windows are laid out at full size and scaled down, because small text scaled up has uneven lines. Six short feature descriptions follow.

`Homepage.astro` closes with the Homebrew command in an Expressive `<Code>` block (its copy button stays visible) and links to the setup guides. `Questions.astro` comes after it, using native `starlight-theme-apple` disclosures. Keep Install within about seven and a half screens of the top: a new section should replace one.

Delete closes the focused window and the Dock reopens it. The simulated menu bar and Option + Z control the arrangement. Free windows can be dragged within the desktop.

Links use `import.meta.env.BASE_URL`. Verify the homepage with `SITE_BASE=/` for the release docs and `SITE_BASE=/latest` for the main-branch docs. The two installation actions have homepage-specific analytics attributes.


## Small surprises

These reward someone who tries what they would try on a Mac. Nothing on the page mentions them, and nothing depends on finding one. A new one should be something macOS or a real app does, and should stay still until asked.

- Click the glass wordmark to see it written again.
- The Dock magnifies, and an app bounces when it opens (`dock.ts`). The yellow button pours a window into its icon. Hold Shift while minimizing, or while opening it from the Dock, for slow motion. Right-click an icon for its window, its workspace and Quit.
- Click the wallpaper to move the windows aside, as in Sonoma; click again, or change anything, to bring them back. Right-click it for other pictures (`wallpaper.ts`). The light around the laptop changes to match.
- A window follows the pointer while it is dragged, then travels to its new place. The window buttons show their symbols under the pointer.
- Choose a city in Weather and it rains, or the stars come out. Nothing falls until then.
- The Apple menu has About This Mac. Sleep turns on the light that laptops used to have, breathing twelve times a minute. Restart shows the startup screen, then resets the demo.
- Ghostty knows `sl`, `cowsay`, `fastfetch`, `say`, `open -a`, `vim`, `sudo`, `brew install`, `exit` and a few more, and the up arrow brings back earlier ones. See `secrets` and `enter()` in `windows.ts`. `help` leaves them out. `say` speaks aloud, only when someone types it.
- In Messages, “Congratulations” sends confetti and “Happy birthday” sends balloons and “Happy New Year” sets off fireworks, as they do in the real app (`effects.ts`).
- Weather’s suns turn. Elsewhere on the site, `LayoutDiagram.astro` rearranges under the pointer and the 404 page is three windows to rearrange. Header, sidebar and copy button icons are animated by the theme.

Animate transforms and opacity. Check `prefers-reduced-motion` before calling `animate()`: the theme’s global rule covers only CSS.

## Copy

Write to one person, about their windows. Lead with what they get, then give one fact they can see in the demo beside it. Section headings are short sentences with a period; card and list headings have none. Use plain verbs and real app names. Leave out superlatives, puns, labels above headings and taglines below them. Use the two-part heading (“One screen. Six layouts.”) once on the page. Check every claim against `rift.default.toml` or the guides, and say when a feature has to be turned on.

## Desktop artwork

`MacWindow.astro` draws the window interiors, and one component serves every section. Inside a window, 1em is 13 macOS points; each section sets the font size on `.surface` to match its scale. Sidebars hide when a window gets narrow, as they do in the real apps. Only the focused window has colored buttons on the desktop.

Every app works. `windows.ts` and `viewers.ts` describe each one as a state, the HTML for that state, and the actions that change it. `draw.ts` holds the parts they share. The server renders the first state and `apps.ts` redraws it after a press or a key.

- `icons.ts` holds the icons used inside windows, from [Phosphor](https://phosphoricons.com) (MIT). Take new ones from the same set and weight; do not draw them.
- `variant` picks what a window opens with: a file in Zed, a session in Ghostty, a page in Safari, an album in Photos. Windows that appear beside each other, or one after another down the page, should show different apps, or at least different variants. No app appears twice in the gallery, and the Overview and Saved Layouts cards share none.
- Mark anything that can be pressed with `data-do="name:value"` and handle it in the app's `act()`. Do not draw a control that does nothing.
- An app with a text field handles keys in `type()`. While a visitor is typing, the page's shortcuts are off; Escape or a click elsewhere ends it. On touch screens the field types its own `sample()`.
- A section can take part with the bubbling events `rift-command`, `rift-windows` and `window-title`. Call `preventDefault()` on `rift-command` when the command worked. `rift-reset` puts the windows inside its target back to their first state.
- `data-lights="close"`, `"zoom"` or `"none"` on a container dims the window buttons that section does not support.
- Zed uses the Everforest Dark Blur theme and shows Rift's own layout code from `source.ts`. The colors come from a few patterns, not a highlighter.
- Ghostty uses the Everforest Dark Hard theme. Its history and the GitHub page in Safari come from the Rift repository.
- Safari opens the pages in `sites.ts`: short versions of the layout guides, Rift on GitHub, and three encyclopedia articles written for the demo. Preview quotes the 1843 paper on the Analytical Engine. The people, messages and notes in the other apps are made up.
- The portrait of Ada Lovelace is [Margaret Carpenter’s painting](https://commons.wikimedia.org/wiki/File:Ada_Lovelace_(crop_3-4).jpg), in the public domain.
- Calendar counts from Monday, June 16, 2025, the date in the menu bar.

The surrounding buttons in `Layouts.astro` handle focus, reordering, and the Dock. Finder is a floating window with sample folders that open.

The WebP files under `public/desktop` include the Sonoma desktop picture, its 120-pixel `-blur` copy for the light around the laptop (each picture in `wallpaper.ts` needs one), and icons rendered locally via AppKit from the installed apps. `lake-blur.webp` is the Stackline backdrop, already blurred. The Saved layouts backdrop is [mountains](https://images.unsplash.com/photo-1464822759023-fed622ff2c3b). `album.webp` is a crop of [a boat on the lake](https://images.unsplash.com/photo-1501785888041-af3ef285b470), `album-lake.webp` of [a lakeside village](https://images.unsplash.com/photo-1470770903676-69b98201ea1c) and `album-mountain.webp` of the Saved layouts backdrop. `photos/` holds the Photos library, each picture at full size and as a `-small` square: [beach](https://images.unsplash.com/photo-1507525428034-b723cf961d3e), [sunset](https://images.unsplash.com/photo-1475924156734-496f6cac6ec1), [shore](https://images.unsplash.com/photo-1505142468610-359e7d316be0), [road](https://images.unsplash.com/photo-1500530855697-b586d89ba3ee), [valley](https://images.unsplash.com/photo-1506744038136-46273834b3fb), [hills](https://images.unsplash.com/photo-1469474968028-56623f02e42e), [bridge](https://images.unsplash.com/photo-1447752875215-b2761acb3c5d), [path](https://images.unsplash.com/photo-1441974231531-c6227db76b6e), [falls](https://images.unsplash.com/photo-1433086966358-54859d0ed716), [stars](https://images.unsplash.com/photo-1519681393784-d120267933ba), [dusk](https://images.unsplash.com/photo-1477346611705-65d1883cee1e), [sea](https://images.unsplash.com/photo-1518837695005-2083093ee35b). The glass wordmark uses a 144 × 96 crop of [a shoreline by Francesco Ungaro](https://unsplash.com/photos/aerial-view-of-a-sandy-beach-and-clear-turquoise-water-UWtrsozbRFc) as its environment map. All images are served locally.
