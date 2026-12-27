import { track } from "../../analytics";

// Quintic smootherstep: zero 1st & 2nd derivatives at endpoints for weighty Apple ramps.
const smootherstep = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const ramp = (t: number, from: number, to: number) =>
  smootherstep(Math.max(0, Math.min(1, (t - from) / (to - from))));

// Critically damped, so the lid and descriptions settle without overshoot.
function spring(k: number, c: number, precision = 0.0012) {
  return {
    at: 0,
    velocity: 0,
    to: 0,
    set(value: number) {
      this.at = this.to = value;
      this.velocity = 0;
    },
    step(dt: number) {
      // Short substeps keep a stiff spring stable when a frame runs long.
      const steps = Math.ceil(dt / .004), h = dt / steps;
      for (let i = 0; i < steps; i++) {
        this.velocity += ((this.to - this.at) * k - this.velocity * c) * h;
        this.at += this.velocity * h;
      }
      const done = Math.abs(this.to - this.at) < precision && Math.abs(this.velocity) < precision * 1.7;
      if (done) this.set(this.to);
      return done;
    },
  };
}

// Scroll past a boundary by this much of a chapter before it changes, so momentum cannot flip it back.
const hysteresis = .12;
// The page opens on overlapping windows. They tile once there has been time to see them.
const tileAt = 1300;
// Once the desktop is in place, a cursor shows what the first description says.
const showAfter = 550;

export function setupTour(
  root: HTMLElement,
  present: (chapter: number, explicit: boolean) => void,
  demonstrate: () => void,
  tryFeature: () => void,
  actionLabel: () => string,
) {
  const wrapper = root.parentElement!;
  const openDemo = document.querySelector<HTMLAnchorElement>(".open-demo")!;
  const screen = root.querySelector<HTMLElement>(".desktop-frame")!;
  const options = root.querySelector<HTMLElement>(".keys")!;
  const panel = root.querySelector<HTMLElement>(".tour")!;
  const chapters = [...panel.querySelectorAll<HTMLElement>("[data-chapter]")];
  const nav = root.querySelector<HTMLElement>(".features")!;
  const steps = [...nav.querySelectorAll<HTMLButtonElement>(".step")];
  const ink = nav.querySelector<HTMLElement>(".ink")!;
  const base = root.querySelector<HTMLElement>(".base")!;
  const playground = root.querySelector<HTMLElement>(".playground")!;
  const macbook = root.querySelector<HTMLElement>(".macbook")!;
  const action = panel.querySelector<HTMLButtonElement>(".try")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const stacked = matchMedia("(max-width: 60rem)");
  const seen = new Set<number>();
  let pendingChapter = -1;
  let timer = 0;

  let inView = false;
  function observeChapter() {
    const visible = inView && !document.hidden && !panel.inert;
    const next = visible && !seen.has(chapter) ? chapter : -1;
    if (next === pendingChapter) return;
    clearTimeout(timer);
    pendingChapter = next;
    if (next < 0) return;
    timer = window.setTimeout(() => {
      seen.add(next);
      void track("tour_chapter", { chapter: chapters[next].dataset.chapter! });
    }, 750);
  }
  document.addEventListener("visibilitychange", observeChapter);
  new IntersectionObserver(entries => {
    inView = entries.at(-1)!.isIntersecting;
    observeChapter();
  }, { rootMargin: "-80px 0px -15% 0px" }).observe(panel);

  // Each feature holds still for its share of the scroll distance, then changes all at once.
  const count = chapters.length;
  const last = count - 1;
  function chapterAt(cursor: number) {
    if (cursor > chapter - hysteresis && cursor < chapter + 1 + hysteresis) return Math.max(0, chapter);
    return Math.max(0, Math.min(last, Math.floor(cursor)));
  }

  let chapter = -1;
  let travel = 0;
  let pin = 0;
  // Where the tour starts on the page. Measuring it while scrolling would force a layout every frame.
  let top = 0;
  let entranceDistance = 1;
  let frame = 0;

  // Scrolling chooses the feature. Springs carry the change, at the same pace however fast the page moves.
  const position = spring(135, 23.2);
  const approach = spring(900, 60);
  // Leans toward the next feature as its boundary gets close.
  const pull = spring(190, 28);

  let previousTime = 0;
  let requested: number | undefined;
  let leaving = -1;
  let initialized = false;

  panel.hidden = false;
  wrapper.classList.add("guided");

  let tabs: [left: number, right: number][] = [];
  let played = false;
  let showing = 0;
  function show(delay: number) {
    if (played || reduce.matches) return;
    played = true;
    showing = window.setTimeout(() => {
      if (chapter === 0) demonstrate();
    }, delay);
  }
  function display(index: number, explicit = false) {
    if (chapter === index) return;
    clearTimeout(showing);
    leaving = chapter;
    chapter = index;
    root.dataset.feature = chapters[index].dataset.chapter;
    chapters.forEach((node, i) => (node.inert = i !== index));
    steps.forEach((button, i) => button.setAttribute("aria-current", String(i === index)));
    present(index, explicit);
    action.textContent = actionLabel();
  }

  // Skip writes that would not change anything on screen.
  const written = new Map<HTMLElement, Record<string, string>>();
  function write(node: HTMLElement, name: string, value: string) {
    let values = written.get(node);
    if (!values) written.set(node, values = {});
    if (values[name] === value) return;
    values[name] = value;
    node.style.setProperty(name, value);
  }

  function paint() {
    // A jump goes straight between two descriptions and passes over the rest.
    const span = leaving < 0 ? 1 : Math.max(1, Math.abs(chapter - leaving));
    chapters.forEach((node, i) => {
      const delta = (i - position.at) / span;
      const opacity = i === chapter || i === leaving ? 1 - ramp(Math.abs(delta), .04, .52) : 0;
      const y = delta * 34 - pull.at * 10;
      write(node, "opacity", opacity.toFixed(4));
      write(node, "visibility", opacity < .01 ? "hidden" : "visible");
      write(node, "transform", Math.abs(y) > .05 && opacity ? `translate3d(0, ${y.toFixed(2)}px, 0)` : "none");
    });
    const from = Math.max(0, Math.min(last, Math.floor(position.at)));
    const [left, right] = [0, 1].map(edge => {
      const start = tabs[from][edge], end = tabs[Math.min(last, from + 1)][edge];
      return start + (end - start) * (position.at - from);
    });
    const lean = pull.at * 9;
    write(ink, "clip-path", `inset(0 calc(100% - ${(right + Math.max(0, lean)).toFixed(2)}px) 0 ${(left + Math.min(0, lean)).toFixed(2)}px round 99px)`);

    const entering = !stacked.matches && approach.at > 0.25;
    const angled = approach.at > 0.6;
    if (screen.inert !== angled) {
      screen.inert = angled;
      playground.classList.toggle("angled", angled);
    }
    if (panel.inert !== entering) {
      wrapper.classList.toggle("entering", entering);
      panel.inert = nav.inert = options.inert = entering;
    }
    // These properties do not inherit. Set each one on the elements that use it.
    const fold = Math.max(0, Math.min(1, approach.at * 1.6 - .6)).toFixed(4);
    for (const node of [macbook, screen, base]) write(node, "--fold", fold);
    for (const node of [macbook, panel, nav, options]) write(node, "--reveal", approach.at.toFixed(4));
    observeChapter();
  }

  function stepSpring(now: number) {
    frame = 0;
    const dt = previousTime ? Math.min(0.032, Math.max(0.001, (now - previousTime) / 1000)) : 0.016;
    previousTime = now;
    const settled = [position, approach, pull].map(value => value.step(dt)).every(Boolean);
    paint();
    if (settled) previousTime = 0;
    else frame = requestAnimationFrame(stepSpring);
  }

  function kick() {
    if (!frame) {
      previousTime = performance.now();
      frame = requestAnimationFrame(stepSpring);
    }
  }

  playground.onclick = () => {
    if (screen.inert) enterDemo("screen");
  };
  function enterDemo(source: "screen" | "link") {
    if (source === "screen") void track("homepage_cta", { placement: "screen", destination: "/", section: "layouts" });
    window.scrollTo({ top: entranceDistance, behavior: reduce.matches ? "instant" : "smooth" });
  }
  openDemo.onclick = event => {
    event.preventDefault();
    enterDemo("link");
  };

  function update(snap = false) {
    if (!travel) {
      const remaining = Math.max(0, Math.min(1, 1 - scrollY / Math.min(entranceDistance, innerHeight * .32)));
      approach.set(reduce.matches ? Number(scrollY <= 0) : smootherstep(remaining));
      display(Math.max(0, chapter));
      paint();
      return;
    }

    const offset = pin + scrollY - top;
    const rawProgress = Math.min(1, Math.max(0, offset / travel));

    const rawT = Math.min(1, Math.max(0, -offset / entranceDistance));
    const nextApproach = smootherstep(rawT);
    const cursor = rawProgress * count;
    approach.to = nextApproach;

    // A direct selection must not activate the chapters it passes.
    if (requested !== undefined && chapterAt(cursor) === requested && Math.abs(cursor - requested - .5) < .3) requested = undefined;
    if (requested === undefined) display(chapterAt(cursor));
    if (nextApproach < .02 && chapter === 0) show(showAfter);
    position.to = chapter;
    pull.to = 0;
    const from = cursor - chapter - .5;
    const ahead = from > 0 ? chapter < last : chapter > 0;
    if (requested === undefined && nextApproach < .05 && ahead) {
      pull.to = Math.sign(from) * ramp(Math.abs(from), .22, .5 + hysteresis);
    }

    if (snap) {
      approach.set(scrollY <= 0 ? 1 : nextApproach);
      position.set(position.to);
      pull.set(pull.to);
      return paint();
    }
    // Nothing here moves while the rest of the page scrolls.
    if ([position, approach, pull].some(value => value.at !== value.to)) kick();
  }

  function measure() {
    const shift = (root.offsetWidth - playground.offsetWidth) / 2;
    wrapper.style.setProperty("--shift", shift + "px");
    // The hero runs the laptop off the bottom of the window, just below its Dock, so the page visibly continues.
    top = wrapper.getBoundingClientRect().top + scrollY;
    const height = (innerHeight - top) / playground.offsetHeight + .035;
    const widest = Math.min(1.28, root.offsetWidth / playground.offsetWidth);
    const scale = Math.min(shift < 1 ? 1 : widest, Math.max(.74, height / .9));
    const angle = Math.acos(Math.max(.64, Math.min(.9, height / scale)));
    wrapper.style.setProperty("--hero-scale", String(scale));
    wrapper.style.setProperty("--hero-angle", angle + "rad");
    const available = innerHeight - root.offsetHeight;
    pin = Math.max(76, Math.min(innerHeight * .32, (available + 52) / 2));
    // The desktop starts centered and reaches its column when the tour pins.
    entranceDistance = Math.max(1, top - pin);
    const pins = !reduce.matches && available >= 110 && innerWidth > 540;
    travel = pins ? Math.round(count * Math.max(340, Math.min(460, innerHeight * .46))) : 0;
    wrapper.style.setProperty("--pin", pin + "px");
    wrapper.style.setProperty("--travel", travel + "px");
    wrapper.classList.toggle("pinned", !!travel);

    tabs = steps.map(step => [step.offsetLeft, step.offsetLeft + step.offsetWidth]);
    if (chapter < 0) display(0);
    if (!travel) {
      cancelAnimationFrame(frame);
      frame = 0;
      requested = undefined;
      position.set(Math.max(0, chapter));
      approach.set(0);
      pull.set(0);
    }
    update(!initialized);
    initialized = true;
  }

  function go(index: number) {
    if (index === chapter && Math.abs(position.to - chapter) < 0.01) return;
    if (reduce.matches || !travel) {
      if (screen.inert) root.scrollIntoView({ block: "center", behavior: reduce.matches ? "instant" : "smooth" });
      if (reduce.matches) position.set(index);
      else position.to = index;
      display(index, true);
      paint();
      if (!reduce.matches) kick();
    } else {
      requested = index;
      position.to = index;
      display(index, true);
      kick();
      const targetTop =
        wrapper.getBoundingClientRect().top - pin + (index + .5) / count * travel;
      scrollBy({ top: targetTop, behavior: "smooth" });
    }
    void track("tour_select", { chapter: root.dataset.feature! });
  }

  steps.forEach((button, i) => (button.onclick = () => go(i)));
  action.onclick = () => {
    void track("tour_action", { chapter: root.dataset.feature! });
    if (root.getBoundingClientRect().bottom > innerHeight) {
      root.scrollIntoView({
        block: "center",
        behavior: reduce.matches ? "instant" : "smooth",
      });
    }
    tryFeature();
    action.textContent = actionLabel();
  };

  const cancel = () => {
    requested = undefined;
  };
  window.addEventListener("wheel", cancel, { passive: true });
  window.addEventListener("touchstart", cancel, { passive: true });
  window.addEventListener("keydown", cancel);
  window.addEventListener("scrollend", cancel);
  window.addEventListener("scroll", () => update(false), { passive: true });
  reduce.addEventListener("change", measure);
  const resized = new ResizeObserver(measure);
  resized.observe(root);
  // Anything above the tour that changes height moves it.
  resized.observe(document.body);
  window.addEventListener("resize", measure);
  measure();
  function open() {
    if (document.hidden) return;
    document.removeEventListener("visibilitychange", open);
    setTimeout(() => wrapper.classList.add("tiled"), tileAt);
    // Nothing pins here, so the first description is already beside the desktop.
    if (!travel) show(tileAt + 1500);
  }
  if (!reduce.matches) {
    document.addEventListener("visibilitychange", open);
    open();
  }
  return () => {
    action.textContent = actionLabel();
  };
}
