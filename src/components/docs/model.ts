// The six layouts, with the rules Rift uses to open, close, focus and move windows. They follow
// `src/layout_engine/systems` with the settings in `rift.default.toml`: a new window goes next to the
// selection, or into the main area in Master Stack.
export type Direction = "left" | "down" | "up" | "right";
export type LayoutName = "traditional" | "bsp" | "master_stack" | "scrolling" | "stack" | "floating";
export type Rect = [x: number, y: number, width: number, height: number];
type Axis = "x" | "y";
type Split = { axis: Axis; children: Node[] };
type Node = string | Split;

const axisOf = (direction: Direction): Axis => direction === "left" || direction === "right" ? "x" : "y";
const isForward = (direction: Direction) => direction === "right" || direction === "down";
const leaves = (node: Node): string[] => typeof node === "string" ? [node] : node.children.flatMap(leaves);
const swap = (list: string[], a: number, b: number) => { [list[a], list[b]] = [list[b], list[a]]; };

export class Model {
  root: Split = { axis: "x", children: [] };
  list: string[] = [];
  frames = new Map<string, Rect>();
  /** The window with focus. */
  focused = "";
  /** What a command acts on: the focused window, or a group around it. */
  selection: Node = "";
  full = false;

  constructor(readonly layout: LayoutName, windows: string[], arrangement?: (string | string[])[]) {
    if (this.tree && arrangement) {
      this.root.children = arrangement.map(item => typeof item === "string" ? item : { axis: "y", children: [...item] });
    } else {
      // Built from the last window up, so the first one ends up in the main area.
      for (const name of layout === "master_stack" ? [...windows].reverse() : windows) this.open(name);
    }
    this.focus(windows.at(-1)!);
  }

  private get tree() { return this.layout === "traditional" || this.layout === "bsp"; }
  get windows() { return this.tree ? leaves(this.root) : this.list; }
  get selected() { return this.selection === this.root ? [] : leaves(this.selection); }

  private path(target: Node, from: Split = this.root): Split[] | undefined {
    if (from.children.includes(target)) return [from];
    for (const child of from.children) {
      const found = typeof child !== "string" && this.path(target, child);
      if (found) return [from, ...found];
    }
  }
  /** Drops empty groups and groups of one. */
  private tidy(split: Split = this.root): void {
    split.children = split.children.flatMap(child => {
      if (typeof child === "string") return [child];
      this.tidy(child);
      return child.children.length > 1 ? [child] : child.children;
    });
    const only = split.children[0];
    if (split === this.root && split.children.length === 1 && typeof only !== "string") Object.assign(split, { axis: only.axis, children: only.children });
  }

  focus(name: string) {
    this.focused = name;
    this.selection = name;
  }

  open(name: string) {
    this.full = false;
    const after = this.list.indexOf(this.focused) + 1;
    if (this.layout === "traditional") {
      const parent = this.path(this.selection)?.at(-1) ?? this.root;
      const at = parent.children.indexOf(this.selection);
      parent.children.splice(at < 0 ? parent.children.length : at + 1, 0, name);
    } else if (this.layout === "bsp") {
      const path = this.path(this.focused);
      if (!path) this.root.children.push(name);
      else {
        const parent = path.at(-1)!;
        if (parent === this.root && parent.children.length < 2) parent.children.push(name);
        // Each split runs across the one that holds it.
        else parent.children.splice(parent.children.indexOf(this.focused), 1, { axis: path.length % 2 ? "y" : "x", children: [this.focused, name] });
      }
    } else if (this.layout === "master_stack") this.list.unshift(name);
    else {
      this.list.splice(after, 0, name);
      const step = this.frames.size % 5;
      this.frames.set(name, [6 + step * 12, 8 + (step * 17) % 38, 46, 50]);
    }
    this.focus(name);
  }

  close(name = this.focused) {
    const windows = this.windows, at = windows.indexOf(name);
    if (at < 0) return;
    this.full = false;
    const beside = this.path(name)?.at(-1)?.children.filter(child => child !== name);
    if (this.tree) {
      const parent = this.path(name)!.at(-1)!;
      parent.children.splice(parent.children.indexOf(name), 1);
      this.tidy();
    } else this.list.splice(at, 1);
    this.frames.delete(name);
    if (name === this.focused || !this.windows.includes(this.focused)) {
      this.focus((beside?.length ? leaves(beside.at(-1)!).at(-1) : this.windows[Math.max(0, at - 1)]) ?? "");
    } else this.focus(this.focused);
  }

  private neighbor(direction: Direction): string | undefined {
    if (["scrolling", "stack"].includes(this.layout)) {
      return axisOf(direction) === "x" ? this.list[this.list.indexOf(this.focused) + (isForward(direction) ? 1 : -1)] : undefined;
    }
    const all = this.rects(), from = all.get(this.focused);
    if (!from) return;
    const main = axisOf(direction) === "x" ? 0 : 1, cross = 1 - main, sign = isForward(direction) ? 1 : -1;
    const middle = (rect: Rect, axis: number) => rect[axis] + rect[axis + 2] / 2;
    let best: string | undefined, least = Infinity;
    for (const [name, rect] of all) {
      const ahead = sign * (middle(rect, main) - middle(from, main));
      if (name === this.focused || ahead < .5) continue;
      const beside = rect[cross] < from[cross] + from[cross + 2] - .5 && from[cross] < rect[cross] + rect[cross + 2] - .5;
      const distance = ahead + Math.abs(middle(rect, cross) - middle(from, cross)) + (beside ? 0 : 1000);
      if (distance < least) [best, least] = [name, distance];
    }
    // Tiles have to touch along the way. Free windows only have to be over there.
    return this.layout === "floating" || least < 1000 ? best : undefined;
  }

  look(direction: Direction) {
    const next = this.neighbor(direction);
    if (next) this.focus(next);
    return !!next;
  }

  move(direction: Direction) {
    const forward = isForward(direction), axis = axisOf(direction);
    if (this.layout === "floating") return false;
    if (!this.tree) {
      const at = this.list.indexOf(this.focused);
      const next = this.layout === "master_stack" ? this.list.indexOf(this.neighbor(direction) ?? "") : axis === "x" ? at + (forward ? 1 : -1) : -1;
      if (!this.list[next]) return false;
      swap(this.list, at, next);
      return true;
    }
    const moving = this.layout === "bsp" ? this.focused : this.selection, path = this.path(moving);
    if (!path) return false;
    const parent = path.at(-1)!, at = parent.children.indexOf(moving);
    if (this.layout === "bsp") {
      const next = this.neighbor(direction);
      if (!next) return false;
      if (parent.children.includes(next)) parent.children.reverse();
      else {
        parent.children.splice(at, 1);
        const beside = this.path(next)!.at(-1)!;
        beside.children.splice(beside.children.indexOf(next), 1, { axis, children: forward ? [next, moving] : [moving, next] });
        this.tidy();
      }
      return true;
    }
    const sibling = parent.axis === axis ? parent.children[at + (forward ? 1 : -1)] : undefined;
    if (typeof sibling === "string") {
      parent.children.splice(at, 1);
      parent.children.splice(at + (forward ? 1 : -1), 0, moving);
    } else if (sibling) {
      // Into the group beside it.
      parent.children.splice(at, 1);
      const near = sibling.axis === axis ? (forward ? 0 : sibling.children.length)
        : Math.max(0, sibling.children.findIndex(child => leaves(child).includes(this.focused))) + (forward ? 0 : 1);
      sibling.children.splice(near, 0, moving);
    } else {
      // Out of its group, beside the first one around it that runs this way.
      const outer = path.slice(0, -1).findLastIndex(split => split.axis === axis);
      if (outer >= 0) {
        parent.children.splice(at, 1);
        const target = path[outer];
        target.children.splice(target.children.indexOf(path[outer + 1]) + (forward ? 1 : 0), 0, moving);
      } else {
        if (this.root.axis === axis) return false;
        parent.children.splice(at, 1);
        const rest: Split = { axis: this.root.axis, children: this.root.children };
        this.root.axis = axis;
        this.root.children = forward ? [rest, moving] : [moving, rest];
      }
    }
    this.tidy();
    return true;
  }

  /** Traditional: puts the selection and its neighbor in a group of their own. */
  join(direction: Direction) {
    if (this.layout !== "traditional") return false;
    const parent = this.path(this.selection)?.at(-1), next = this.neighbor(direction);
    if (!parent || !next || leaves(this.selection).includes(next)) return false;
    const at = parent.children.indexOf(this.selection);
    const target = parent.children.findIndex(child => leaves(child).includes(next));
    if (target < 0 || Math.abs(target - at) !== 1 || parent.axis !== axisOf(direction) || parent.children.length === 2) return false;
    const pair = [parent.children[at], parent.children[target]];
    if (target < at) pair.reverse();
    const group: Split = { axis: axisOf(direction), children: pair.flatMap(node => typeof node !== "string" && node.axis === axisOf(direction) ? node.children : [node]) };
    parent.children.splice(Math.min(at, target), 2, group);
    this.selection = group;
    return true;
  }
  turn() {
    if (this.layout !== "traditional") return false;
    const group = typeof this.selection === "string" ? this.path(this.selection)?.at(-1) : this.selection;
    if (!group) return false;
    group.axis = group.axis === "x" ? "y" : "x";
    return true;
  }
  separate() {
    if (this.layout !== "traditional") return false;
    const group = typeof this.selection === "string" ? this.path(this.selection)?.at(-1) : this.selection;
    const outer = group && this.path(group)?.at(-1);
    if (!outer) return false;
    outer.children.splice(outer.children.indexOf(group), 1, ...group.children);
    this.focus(this.focused);
    return true;
  }

  /** Where each window is, in percentages of the display. */
  rects(): Map<string, Rect> {
    const all = new Map<string, Rect>(), count = this.list.length;
    const place = (node: Node, [x, y, width, height]: Rect) => {
      if (typeof node === "string") return void all.set(node, [x, y, width, height]);
      const share = 1 / node.children.length;
      node.children.forEach((child, i) => place(child, node.axis === "x"
        ? [x + width * share * i, y, width * share, height] : [x, y + height * share * i, width, height * share]));
    };
    if (this.tree) place(this.root, [0, 0, 100, 100]);
    else this.list.forEach((name, i) => all.set(name,
      this.layout === "floating" ? this.frames.get(name)!
      : count === 1 && this.layout !== "scrolling" ? [0, 0, 100, 100]
      : this.layout === "scrolling" ? [15 + (i - this.list.indexOf(this.focused)) * 70, 0, 70, 100]
      : this.layout === "stack" ? [i * 7, 0, 100 - (count - 1) * 7, 100]
      : i ? [60, (i - 1) * 100 / (count - 1), 40, 100 / (count - 1)] : [0, 0, 60, 100]));
    if (this.full && all.has(this.focused)) all.set(this.focused, [0, 0, 100, 100]);
    return all;
  }
}
