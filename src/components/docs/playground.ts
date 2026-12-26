import { track } from "../../analytics";
import { Model, type Direction, type LayoutName } from "./model";

/** Rift's default shortcuts, as far as one display can show them. Returns whether the key was one of them. */
function command(model: Model, event: KeyboardEvent) {
  const letters: Record<string, Direction> = { KeyH: "left", KeyJ: "down", KeyK: "up", KeyL: "right" };
  const arrows: Record<string, Direction> = { ArrowLeft: "left", ArrowDown: "down", ArrowUp: "up", ArrowRight: "right" };
  const { code, shiftKey, ctrlKey } = event;
  if (ctrlKey) {
    if (code !== "KeyE" || shiftKey || model.layout !== "traditional") return false;
    model.separate();
  } else if (letters[code]) shiftKey ? model.move(letters[code]) : model.look(letters[code]);
  else if (model.layout === "traditional" && shiftKey && arrows[code]) model.join(arrows[code]);
  else if (model.layout === "traditional" && !shiftKey && code === "Slash") model.turn();
  else if (code === "KeyF") model.full = !model.full;
  else return false;
  return true;
}

const all: Playground[] = [];
class Playground extends HTMLElement {
  run!: (event: KeyboardEvent) => boolean;
  connectedCallback() {
    const { order, arrangement, focus } = JSON.parse(this.dataset.setup!);
    const layout = this.dataset.layout as LayoutName;
    const screen = this.querySelector<HTMLElement>(".screen")!, status = this.querySelector('[role="status"]')!;
    const tiles = [...this.querySelectorAll<HTMLElement>(".tile")];
    const button = (name: string) => this.querySelector<HTMLButtonElement>(`[data-act="${name}"]`)!;
    const start = () => {
      const model = new Model(layout, order, arrangement);
      model.focus(focus);
      return model;
    };
    let model = start(), used = false;

    const draw = (say = true) => {
      const rects = model.rects(), windows = model.windows;
      for (const tile of tiles) {
        const name = tile.dataset.name!, rect = rects.get(name);
        tile.classList.toggle("opening", tile.hidden && !!rect);
        tile.hidden = !rect;
        if (!rect) continue;
        ["left", "top", "width", "height"].forEach((side, i) => tile.style.setProperty(side, `${rect[i]}%`));
        tile.style.zIndex = String(name === model.focused ? 9 : windows.indexOf(name));
        tile.classList.toggle("selected", model.selected.includes(name));
      }
      button("open").disabled = windows.length === tiles.length;
      button("close").disabled = !windows.length;
      if (say) {
        // The first use of each one, whichever way it was used.
        if (!used) void track("playground_start", { layout });
        used = true;
        button("reset").hidden = false;
        status.textContent = !windows.length ? "No windows" : model.selected.length > 1 ? `${model.selected.join(" and ")} selected`
          : `${model.focused}, ${windows.length} ${windows.length === 1 ? "window" : "windows"}`;
      }
    };
    button("open").onclick = () => {
      const next = tiles.find(tile => !model.windows.includes(tile.dataset.name!));
      if (next) model.open(next.dataset.name!);
      draw();
    };
    button("close").onclick = () => { model.close(); draw(); };
    button("reset").onclick = () => {
      model = start();
      draw(false);
      button("reset").hidden = true;
      button("open").focus({ preventScroll: true });
    };
    screen.onpointerdown = event => {
      const tile = (event.target as Element).closest<HTMLElement>(".tile");
      if (!tile || event.button) return;
      const name = tile.dataset.name!;
      model.focus(name);
      draw();
      const frame = model.frames.get(name);
      if (layout !== "floating" || model.full || !frame) return;
      const box = screen.getBoundingClientRect(), [x, y, width, height] = frame;
      const { clientX, clientY, pointerId } = event;
      screen.setPointerCapture(pointerId);
      tile.classList.add("held");
      screen.onpointermove = moved => {
        frame[0] = Math.max(-width / 2, Math.min(100 - width / 2, x + 100 * (moved.clientX - clientX) / box.width));
        frame[1] = Math.max(0, Math.min(100 - height / 2, y + 100 * (moved.clientY - clientY) / box.height));
        tile.style.left = `${frame[0]}%`;
        tile.style.top = `${frame[1]}%`;
      };
      screen.onlostpointercapture = () => {
        screen.onpointermove = screen.onlostpointercapture = null;
        tile.classList.remove("held");
      };
    };
    this.run = event => {
      if (!command(model, event)) return false;
      draw();
      return true;
    };
    draw(false);
    this.querySelector<HTMLElement>(".controls")!.hidden = false;
    this.classList.add("ready");
    all.push(this);
  }
}
customElements.define("layout-playground", Playground);

// Shortcuts go to the display nearest the middle of the window, if one is in view.
document.addEventListener("keydown", event => {
  if (!event.altKey || event.metaKey || event.defaultPrevented || (event.target as Element).closest("input, textarea, select, dialog")) return;
  // On a tiled page they move its tiles, unless a control here has focus.
  if (document.documentElement.hasAttribute("data-tiled") && !(event.target as Element).closest("layout-playground")) return;
  const nearest = all.map(element => {
    const box = element.querySelector(".screen")!.getBoundingClientRect();
    return { element, seen: box.bottom > 60 && box.top < innerHeight - 60, away: Math.abs(box.top + box.height / 2 - innerHeight / 2) };
  }).filter(({ seen }) => seen).sort((a, b) => a.away - b.away)[0];
  if (nearest?.element.run(event)) event.preventDefault();
});
