// The full-screen effects Messages plays when you say the right thing.
export type Effect = "confetti" | "balloons" | "fireworks";
const sparks = 30, bursts = 6;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const colors = ["#ff453a", "#ff9f0a", "#ffd60a", "#30d158", "#40c8e0", "#0a84ff", "#bf5af2", "#ff375f"];
const between = (low: number, high: number) => low + Math.random() * (high - low);

export function play(surface: HTMLElement, effect: Effect) {
  if (reduced.matches) return;
  surface.querySelector(".effect")?.remove();
  const layer = document.createElement("span");
  layer.className = `effect ${effect}`;
  const count = { confetti: 44, balloons: 8, fireworks: bursts * sparks }[effect];
  const pieces = Array.from({ length: count }, (_, i) => {
    const piece = document.createElement("i");
    piece.style.setProperty("--color", colors[(effect === "fireworks" ? Math.floor(i / sparks) * 3 : i) % colors.length]);
    layer.append(piece);
    return piece;
  });
  surface.append(layer);
  const centers = Array.from({ length: bursts }, (_, i) => [14 + (i * 37) % 74 + between(-5, 5), between(16, 46), between(9, 14)]);
  const done = pieces.map((piece, i) => {
    if (effect === "fireworks") {
      const burst = Math.floor(i / sparks), [x, y, size] = centers[burst], angle = i * 2 * Math.PI / sparks;
      // Each spark is a streak that points outward, slows, shortens and falls.
      const reach = size * (i % 3 ? between(.82, 1.05) : between(.4, .62)), out = (far: number, fall: number, long: number) =>
        `translate(${x}cqw, calc(${y}cqh + ${fall}em)) rotate(${(angle + between(-.03, .03)).toFixed(3)}rad) translateX(${(reach * far).toFixed(2)}em) scaleX(${long})`;
      return piece.animate([
        { opacity: 0, transform: out(0, 0, .2) },
        { opacity: 1, transform: out(.12, 0, 1), offset: .05, easing: "cubic-bezier(.1,.7,.3,1)" },
        { opacity: 1, transform: out(.92, .7, .55), offset: .5, easing: "cubic-bezier(.4,0,.8,.6)" },
        { opacity: 0, transform: out(1, 2.6, .12) },
      ], { duration: between(1350, 1750), delay: 350 + burst * 460, fill: "both" });
    }
    if (effect === "confetti") {
      const x = between(-4, 104), drift = between(-14, 14), turn = between(-540, 540);
      return piece.animate([
        { transform: `translate(${x}cqw, -8cqh) rotate(0) rotateX(0)` },
        { opacity: 1, offset: .8 },
        { opacity: 0, transform: `translate(${x + drift}cqw, 108cqh) rotate(${turn}deg) rotateX(${turn * 2.4}deg)` },
      ], { duration: between(1500, 2900), delay: between(0, 500), easing: "cubic-bezier(.2,.5,.6,.9)", fill: "both" });
    }
    const x = (i + .5) * 100 / count + between(-5, 5), sway = between(2, 5) * (i % 2 ? 1 : -1), size = between(.8, 1.2);
    return piece.animate(Array.from({ length: 13 }, (_, step) => ({
      transform: `translate(calc(${x + Math.sin(step * .8) * sway}cqw - 50%), ${110 - step * 13}cqh) rotate(${Math.cos(step * .8) * sway}deg) scale(${size})`,
    })), { duration: between(3600, 4800), delay: between(0, 700), fill: "both" });
  });
  void Promise.allSettled(done.map(animation => animation.finished)).then(() => layer.remove());
}
