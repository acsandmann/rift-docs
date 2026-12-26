// The Dock's magnification and the bounce of an app that is opening.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const growth = .42;

/** Icons grow toward the pointer and push the rest aside, as in the macOS Dock. */
export function magnify(dock: HTMLElement) {
  let icons: { button: HTMLElement; image: HTMLElement; center: number }[] = [];
  let width = 0, reach = 1, left = 0, ratio = 1;
  let target = 0, amount = 0, pointer = 0, frame = 0, last = 0;

  function measure() {
    const box = dock.getBoundingClientRect();
    width = dock.offsetWidth;
    left = box.left;
    ratio = width / box.width;
    icons = [...dock.querySelectorAll<HTMLElement>("button")].map(button => ({
      button, image: button.querySelector<HTMLElement>("img")!, center: button.offsetLeft + button.offsetWidth / 2,
    }));
    reach = icons[1].button.offsetWidth * 2.6;
  }
  // The size at each point follows a raised cosine, so where a point ends up is the integral of that.
  // The point under the pointer stays under it.
  const place = (x: number, size: number) => {
    const from = Math.max(-reach, Math.min(reach, x - pointer));
    return x + size * (from / 2 + reach / (2 * Math.PI) * Math.sin(Math.PI * from / reach)) - x;
  };
  function step(now: number) {
    const passed = Math.min(40, now - last);
    last = now;
    amount += (target - amount) * (1 - Math.exp(-passed / 55));
    const settled = Math.abs(target - amount) < .004;
    if (settled) amount = target;
    const size = growth * amount;
    for (const { button, image, center } of icons) {
      const distance = Math.min(1, Math.abs(center - pointer) / reach);
      button.style.translate = amount ? `${place(center, size).toFixed(2)}px 0` : "";
      image.style.scale = amount ? (1 + size * Math.cos(distance * Math.PI / 2) ** 2).toFixed(4) : "";
    }
    dock.style.setProperty("--before", `${place(0, size).toFixed(2)}px`);
    dock.style.setProperty("--after", `${place(width, size).toFixed(2)}px`);
    frame = settled ? 0 : requestAnimationFrame(step);
  }
  function wake() {
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  }
  dock.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || reduced.matches) return;
    if (!target) measure();
    target = 1;
    pointer = (event.clientX - left) * ratio;
    wake();
  });
  dock.addEventListener("pointerleave", () => {
    target = 0;
    wake();
  });
}

/** An app that is opening bounces. */
export function bounce(button: HTMLElement) {
  if (reduced.matches) return;
  button.querySelector("img")!.animate([
    { translate: "0 0", easing: "cubic-bezier(.2,.6,.4,1)" },
    { translate: "0 -46%", offset: .36, easing: "cubic-bezier(.6,0,.8,.4)" },
    { translate: "0 0", offset: .72, easing: "cubic-bezier(.2,.6,.4,1)" },
    { translate: "0 -9%", offset: .86, easing: "cubic-bezier(.6,0,.8,.4)" },
    { translate: "0 0" },
  ], { duration: 640 });
}

/**
 * Pours a window into its Dock icon, or back out of it. Tilting the window away narrows the end by the
 * Dock, which looks like the genie effect and costs one composited layer.
 */
export function pour(window: HTMLElement, icon: HTMLElement, { out = false, slow = false } = {}) {
  if (reduced.matches || !window.offsetWidth || !icon.offsetWidth) return;
  const from = window.getBoundingClientRect(), to = icon.getBoundingClientRect();
  const x = to.left + to.width / 2 - from.left - from.width / 2, y = to.top + to.height * .7 - from.bottom;
  const depth = Math.round(from.height * 1.5), small = to.width * .5 / from.width;
  const pose = (along: number, down: number, tilt: number, wide: number, tall: number) =>
    `translate(${(x * along).toFixed(1)}px, ${(y * down).toFixed(1)}px) perspective(${depth}px) rotateX(${tilt}deg) scale(${wide.toFixed(4)}, ${tall.toFixed(4)})`;
  const frames = [
    { offset: 0, opacity: 1, transform: pose(0, 0, 0, 1, 1) },
    { offset: .3, opacity: 1, transform: pose(.12, .3, -20, .74, .86) },
    { offset: .62, opacity: 1, transform: pose(.62, .72, -30, .36, .56) },
    { offset: .88, opacity: 1, transform: pose(.96, .97, -24, Math.max(small, .1), .2) },
    { offset: 1, opacity: 0, transform: pose(1, 1, 0, small, .04) },
  ];
  window.style.transformOrigin = "50% 100%";
  const animation = window.animate(out ? frames.reverse().map(frame => ({ ...frame, offset: 1 - frame.offset })) : frames,
    { duration: slow ? 4200 : 460, easing: out ? "cubic-bezier(.2,.7,.3,1)" : "cubic-bezier(.45,0,.75,.6)" });
  animation.onfinish = animation.oncancel = () => { window.style.transformOrigin = ""; };
  return animation;
}
