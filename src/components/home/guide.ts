// A cursor that works the desktop, so what the first preview shows has a visible cause.
const reach = 620;
const press = 130;

export function setupGuide(root: HTMLElement) {
  const desktop = root.querySelector<HTMLElement>(".desktop")!;
  const cursor = root.querySelector<SVGElement>(".guide-cursor")!;
  let timers: number[] = [];
  const later = (run: () => void, delay: number) => timers.push(window.setTimeout(run, delay));

  // Positions are percentages of the desktop, so they survive resizing.
  function place(x: number, y: number) {
    cursor.style.setProperty("--cx", x.toFixed(2));
    cursor.style.setProperty("--cy", y.toFixed(2));
  }
  return {
    stop() {
      timers.forEach(clearTimeout);
      timers = [];
      cursor.classList.remove("on");
    },
    /** Presses each target in turn. A result follows its press, never the other way around. */
    run(steps: { target: HTMLElement; result: () => void; hold: number; bounce?: boolean }[]) {
      cursor.style.transition = "none";
      place(62, 58);
      cursor.getBoundingClientRect();
      cursor.style.transition = "";
      cursor.classList.add("on");
      const next = (index: number) => {
        if (index === steps.length) return cursor.classList.remove("on");
        const { target, result, hold, bounce } = steps[index];
        // Measured now, since the last step may have moved things.
        const box = target.getBoundingClientRect(), frame = desktop.getBoundingClientRect();
        place(100 * (box.left + box.width * .56 - frame.left) / frame.width,
          100 * (box.top + box.height * .56 - frame.top) / frame.height);
        later(() => cursor.animate([{ scale: 1 }, { scale: .82 }, { scale: 1 }], { duration: press * 2, easing: "ease-out" }), reach);
        later(() => {
          result();
          if (bounce) target.animate([{ transform: "none" }, { transform: "translateY(-22%)" }, { transform: "none" }],
            { duration: 460, easing: "cubic-bezier(.3,.7,.3,1)" });
          later(() => next(index + 1), hold);
        }, reach + press);
      };
      next(0);
    },
  };
}
