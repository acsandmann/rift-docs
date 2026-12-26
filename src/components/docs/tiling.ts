import { surprise } from "../../analytics";
// Rift's shortcuts, on the docs themselves. Option–Z turns the page into tiles: the sidebar, the article
// and the contents. `styles/tiling.css` lays them out from the properties written here.
type Tile = "sidebar" | "article" | "toc";
type State = { order: Tile[]; focused: Tile; sizes: Record<string, number>; previous?: string };
const key = "rift:tiles";
const page = document.documentElement;
const wide = matchMedia("(min-width: 72rem)");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const find = { sidebar: ".sidebar-pane", article: ".main-pane", toc: ".right-sidebar" };
const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const tile = (name: Tile) => document.querySelector<HTMLElement>(find[name]);

function read(): State | undefined {
  try { return JSON.parse(sessionStorage.getItem(key) || "null")?.state; } catch { return undefined; }
}
let state = read();
const properties = ({ order, sizes }: State) =>
  order.map((name, i) => `--tile-${name}:${i};`).join("") + Object.entries(sizes).map(([name, size]) => `--${name}-size:${size}rem;`).join("")
  + `--tile-wallpaper:url("${base}/desktop/sonoma.webp");`;

/** Tiles this page has, in order. */
const present = () => state!.order.filter(name => tile(name)?.offsetWidth);

function apply() {
  for (const name of Object.keys(find) as Tile[]) tile(name)?.toggleAttribute("data-focused", !!state && state.focused === name);
  for (const property of [...page.style].filter(name => /^--(tile-|\w+-size)/.test(name))) page.style.removeProperty(property);
  page.toggleAttribute("data-tiled", !!state);
  if (state) page.style.cssText += properties(state);
  else delete page.dataset.tileFull;
  try {
    // `astro.config.mjs` reads `css` before the first paint of the next page.
    if (state) sessionStorage.setItem(key, JSON.stringify({ state, css: properties(state) }));
    else sessionStorage.removeItem(key);
  } catch { /* The tiles last until the next page. */ }
}
/** Lets the browser animate from the old arrangement to the new one. */
function change(update: () => void) {
  if (reduced.matches || !document.startViewTransition) return update();
  page.dataset.tileMoving = "";
  const transition = document.startViewTransition(update);
  void transition.finished.finally(() => { delete page.dataset.tileMoving; });
}
function focus(name: Tile) {
  state!.focused = name;
  const element = tile(name)!;
  if (!element.contains(document.activeElement)) {
    element.tabIndex = -1;
    element.focus({ preventScroll: true });
  }
  apply();
}

let notice: HTMLElement | undefined;
function say() {
  notice = document.createElement("div");
  notice.className = "tile-notice";
  notice.setAttribute("role", "status");
  document.body.append(notice);
  notice.innerHTML = `<span class="chord"><kbd data-key="Alt"><span class="sr-only">Option</span></kbd><kbd data-key="KeyZ">Z</kbd></span> to stop tiling this page`;
  const mine = notice;
  setTimeout(() => mine.remove(), 4200);
}

function toggle() {
  const article = tile("article")!, tiled = !!state, from = tiled ? article.scrollTop : scrollY;
  change(() => {
    state = tiled ? undefined : { order: ["sidebar", "article", "toc"], focused: "article", sizes: { sidebar: 16.25, toc: 16.25 } };
    apply();
    // Keep the same line at the top.
    if (state) {
      scrollTo({ top: 0, behavior: "instant" });
      article.scrollTop = from;
      focus("article");
    } else {
      scrollTo({ top: from, behavior: "instant" });
      article.removeAttribute("tabindex");
    }
  });
  notice?.remove();
  if (tiled) return;
  surprise("docs_tiling");
  say();
}

function run(event: KeyboardEvent): boolean {
  const { code, shiftKey } = event;
  const tiles = present(), at = tiles.indexOf(state!.focused);
  const step = { KeyH: -1, KeyL: 1 }[code];
  if (step) {
    const next = tiles[at + step];
    if (!next) return true;
    if (!shiftKey) {
      if (page.dataset.tileFull !== undefined) change(() => { delete page.dataset.tileFull; focus(next); });
      else focus(next);
    } else change(() => {
      const { order, focused } = state!, a = order.indexOf(focused), b = order.indexOf(next);
      [order[a], order[b]] = [order[b], order[a]];
      apply();
    });
  } else if (code === "KeyF") {
    change(() => {
      const kind = shiftKey ? "gaps" : "screen";
      if (page.dataset.tileFull === kind) delete page.dataset.tileFull;
      else page.dataset.tileFull = kind;
    });
  } else if (shiftKey && (code === "Equal" || code === "Minus")) {
    const { sizes, focused } = state!, by = code === "Equal" ? 2 : -2;
    const names = focused === "article" ? tiles.filter(name => name !== "article") : [focused];
    change(() => {
      for (const name of names) sizes[name] = Math.max(12, Math.min(26, sizes[name] + (focused === "article" ? -by : by)));
      apply();
    });
  } else if (!shiftKey && /^Digit[0-3]$/.test(code)) {
    // The links in the header are the workspaces.
    const link = document.querySelectorAll<HTMLAnchorElement>(".apple-header__nav a")[Number(code.at(-1))];
    if (link) {
      state!.previous = location.href;
      apply();
      location.assign(link.href);
    }
  } else if (!shiftKey && code === "Tab" && state!.previous) {
    const { previous } = state!;
    state!.previous = location.href;
    apply();
    location.assign(previous);
  } else return false;
  return true;
}

// The homepage has a desktop of its own, and there is no room to tile a small window.
if (!page.hasAttribute("data-has-hero") && tile("article")) {
  if (state) {
    apply();
    // The tile focused on the last page may not be on this one.
    if (!present().includes(state.focused)) {
      state.focused = "article";
      apply();
    }
  }
  document.addEventListener("keydown", event => {
    if (!event.altKey || event.metaKey || event.ctrlKey || event.defaultPrevented || !wide.matches || page.dataset.tileMoving !== undefined) return;
    if ((event.target as Element).closest("input, textarea, select, dialog, layout-playground")) return;
    if (event.code === "KeyZ" && !event.shiftKey) {
      event.preventDefault();
      toggle();
    } else if (state && run(event)) event.preventDefault();
  });
  document.addEventListener("pointerdown", event => {
    if (!state) return;
    const name = (Object.keys(find) as Tile[]).find(name => tile(name)?.contains(event.target as Node));
    if (name && name !== state.focused) {
      state.focused = name;
      apply();
    }
  });
}
