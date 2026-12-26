# Interactive docs

The guides use Rift's own shortcuts and rules, so what a reader tries here works the same way on their Mac.

- `LayoutPlayground.astro` is the diagram at the top of each layout page. The server draws the first arrangement; `playground.ts` adds the buttons, dragging and shortcuts. Keys go to the playground with focus, or else the one nearest the middle of the window.
- `model.ts` holds the layout rules. They follow `src/layout_engine/systems` and `rift.default.toml` in the Rift repository. When a rule changes there, change it here. It has no DOM code, so it can be tested alone.
- `keys.ts` presses the keycaps on the page as the reader presses the keys. `src/keycaps.mjs` makes the keycaps: write a shortcut in bold or in a table cell, such as `**Option–Shift–H**`. Screen readers still get the words.
- `tiling.ts` and `src/styles/tiling.css` tile the docs page itself with Option–Z. The rest of Rift's shortcuts then work on the sidebar, the article and the contents: focus, move, fullscreen, resize and workspaces, which are the header links. It needs a window at least 72rem wide and stays off on the homepage and the 404 page. The arrangement lasts for the browser session, and a script in `astro.config.mjs` restores it before the first paint.

Nothing depends on finding these. If Rift is running it takes the shortcuts first, so every playground also has buttons.
