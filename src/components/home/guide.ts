// A cursor that opens an app from the Dock, so the first preview has a visible cause.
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
    // The result follows the press, never the other way around.
    click(target: HTMLElement, result: () => void) {
      const box = target.getBoundingClientRect(), frame = desktop.getBoundingClientRect();
      cursor.style.transition = "none";
      place(70, 64);
      cursor.getBoundingClientRect();
      cursor.style.transition = "";
      cursor.classList.add("on");
      place(100 * (box.left + box.width * .56 - frame.left) / frame.width,
        100 * (box.top + box.height * .56 - frame.top) / frame.height);
      later(() => cursor.animate([{ scale: 1 }, { scale: .82 }, { scale: 1 }], { duration: press * 2, easing: "ease-out" }), reach);
      later(() => {
        result();
        target.animate([{ transform: "none" }, { transform: "translateY(-22%)" }, { transform: "none" }],
          { duration: 460, easing: "cubic-bezier(.3,.7,.3,1)" });
      }, reach + press);
      later(() => cursor.classList.remove("on"), reach + 900);
    },
  };
}
