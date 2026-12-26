export type Rect = [x: number, y: number, w: number, h: number];

// Each new window splits the last one, alternating direction. The others keep their place.
function split(count: number, [x, y, w, h]: Rect, depth = 0): Rect[] {
  if (count < 2) return [[x, y, w, h]];
  return depth % 2
    ? [[x, y, w, h / 2], ...split(count - 1, [x, y + h / 2, w, h / 2], depth + 1)]
    : [[x, y, w / 2, h], ...split(count - 1, [x + w / 2, y, w / 2, h], depth + 1)];
}

// Fractions of a workspace. Only Scrolling reads the widths or goes past the edges.
export function arrange(layout: string, widths: number[], selected = 0): Rect[] {
  const count = widths.length;
  if (layout === "scrolling") {
    const before = (index: number) => widths.slice(0, index).reduce((sum, width) => sum + width, 0);
    const shift = .5 - before(selected) - widths[selected] / 2;
    return widths.map((width, i) => [before(i) + shift, 0, width, 1]);
  }
  if (layout === "bsp" || count < 2) return split(count, [0, 0, 1, 1]);
  if (layout === "stack") return widths.map((_, i) => [i * .05, 0, 1 - (count - 1) * .05, 1]);
  if (layout === "floating") return widths.map((_, i) => [.05 + i * .13, .05 + (i % 3) * .13, .5, .62]);
  if (layout === "traditional") return widths.map((_, i) => i ? [.5, (i - 1) / (count - 1), .5, 1 / (count - 1)] : [0, 0, .5, 1]);
  return widths.map((_, i) => i ? [.64, (i - 1) / (count - 1), .36, 1 / (count - 1)] : [0, 0, .64, 1]);
}
