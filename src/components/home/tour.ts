import { track } from "../../analytics";

// Quintic smootherstep: zero 1st & 2nd derivatives at endpoints for weighty Apple ramps.
const smootherstep = (t: number) => t * t * t * (t * (6 * t - 15) + 10);

export function setupTour(
  root: HTMLElement,
  present: (chapter: number, explicit: boolean, previewMusic: boolean) => void,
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
  const action = panel.querySelector<HTMLButtonElement>(".try")!;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const stacked = matchMedia("(max-width: 60rem)");
  const seen = new Set<number>();
  let pendingChapter = -1;
  let timer = 0;

  function observeChapter() {
    const bounds = panel.getBoundingClientRect();
    const visible = !document.hidden && !panel.inert && bounds.top < innerHeight * .85 && bounds.bottom > 80;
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

  // Give each feature a deliberate scroll detent. A generous buffer around each
  // boundary keeps trackpad momentum from switching chapters prematurely.
  const count = chapters.length;
  const hysteresis = 0.14;
  function progressToChapter(progress: number) {
    const cursor = progress * count;
    if (cursor >= targetPos - hysteresis && cursor < targetPos + 1 + hysteresis) return targetPos;
    return Math.max(0, Math.min(count - 1, Math.floor(cursor)));
  }

  function chapterToProgress(index: number) {
    return (index + .5) / count;
  }

  let chapter = -1;
  let travel = 0;
  let pin = 0;
  let entranceDistance = 1;
  let frame = 0;

  // Spring positions are independent of the native scroll position.
  let position = 0;
  let posVel = 0;
  let targetPos = 0;

  let approach = 0;
  let appVel = 0;
  let targetApproach = 0;

  let pull = 0;
  let pullVel = 0;
  let targetPull = 0;

  let rawProgress = 0;
  let previousTime = 0;
  let requested: number | undefined;
  let initialized = false;

  panel.hidden = false;
  wrapper.classList.add("guided");

  function alignSelection() {
    const step = steps[chapter];
    if (!step) return;
    nav.style.setProperty("--offset", step.offsetLeft + "px");
    nav.style.setProperty("--width", step.offsetWidth + "px");
  }

  let musicVisible = false;
  function display(index: number, explicit = false) {
    // Open Music during the first hold, after the initial tiling settles.
    const previewMusic = index === 0 && travel > 0 && rawProgress > 0.055;
    if (chapter !== index || previewMusic !== musicVisible) {
      musicVisible = previewMusic;
      chapter = index;
      root.dataset.feature = chapters[index].dataset.chapter;
      chapters.forEach((node, i) => (node.inert = i !== index));
      steps.forEach((button, i) => button.setAttribute("aria-current", String(i === index)));
      alignSelection();
      present(index, explicit, previewMusic);
      action.textContent = actionLabel();
    }
  }

  function paint() {
    const moving = Math.abs(position - chapter) > 0.0015 || Math.abs(posVel) > 0.008;
    panel.classList.toggle("moving", moving);

    // Crossfade the outgoing and incoming descriptions.
    chapters.forEach((node, i) => {
      const delta = i - position;
      const distance = Math.abs(delta);
      const rawOpacity = Math.min(1, Math.max(0, 1 - distance));
      const opacity = rawOpacity * rawOpacity * (3 - 2 * rawOpacity);
      const blur = Math.min(3, distance * 4);
      const y = delta * 24;
      const scale = 1 - Math.min(0.055, distance * 0.06);

      node.style.opacity = String(opacity);
      if (opacity > 0.002 && (moving || distance > 0.002)) {
        node.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        node.style.filter = blur > 0.12 ? `blur(${blur.toFixed(2)}px)` : "";
      } else {
        node.style.transform = "";
        node.style.filter = "";
      }
    });

    const entering = !stacked.matches && approach > 0.25;
    wrapper.classList.toggle("entering", entering);
    screen.inert = approach > 0.6;
    panel.inert = nav.inert = options.inert = entering;
    wrapper.style.setProperty("--approach", approach.toFixed(4));
    wrapper.style.setProperty("--progress", rawProgress.toFixed(4));
    wrapper.style.setProperty("--pull", pull.toFixed(4));
    observeChapter();
  }

  function stepSpring(now: number) {
    frame = 0;
    const dt = previousTime ? Math.min(0.032, Math.max(0.001, (now - previousTime) / 1000)) : 0.016;
    previousTime = now;

    // Critically-damped springs (ζ ≈ 1.02) give the lid and chapters tactile Apple weight.
    const posK = 155;
    const posC = 25.5;
    const posAccel = (targetPos - position) * posK - posVel * posC;
    posVel += posAccel * dt;
    position += posVel * dt;

    const appK = 165;
    const appC = 26.2;
    const appAccel = (targetApproach - approach) * appK - appVel * appC;
    appVel += appAccel * dt;
    approach += appVel * dt;

    const pullK = 190;
    const pullC = 28;
    const pullAccel = (targetPull - pull) * pullK - pullVel * pullC;
    pullVel += pullAccel * dt;
    pull += pullVel * dt;

    const posDone = Math.abs(targetPos - position) < 0.0012 && Math.abs(posVel) < 0.002;
    const appDone = Math.abs(targetApproach - approach) < 0.0012 && Math.abs(appVel) < 0.002;
    const pullDone = Math.abs(targetPull - pull) < 0.0012 && Math.abs(pullVel) < 0.002;

    if (posDone) {
      position = targetPos;
      posVel = 0;
    }
    if (appDone) {
      approach = targetApproach;
      appVel = 0;
    }
    if (pullDone) {
      pull = targetPull;
      pullVel = 0;
    }

    display(Math.max(0, Math.min(count - 1, Math.round(position))));
    paint();

    if (!posDone || !appDone || !pullDone) {
      frame = requestAnimationFrame(stepSpring);
    } else {
      previousTime = 0;
    }
  }

  function kick() {
    if (!frame) {
      previousTime = performance.now();
      frame = requestAnimationFrame(stepSpring);
    }
  }

  root.querySelector<HTMLElement>(".playground")!.onclick = () => {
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
      approach = targetApproach = reduce.matches ? Number(scrollY <= 0) : smootherstep(remaining);
      wrapper.style.removeProperty("--progress");
      display(Math.max(0, chapter));
      return paint();
    }

    const offset = pin - wrapper.getBoundingClientRect().top;
    rawProgress = Math.min(1, Math.max(0, offset / travel));

    const rawT = Math.min(1, Math.max(0, -offset / entranceDistance));
    const nextApproach = smootherstep(rawT);
    const value = progressToChapter(rawProgress);

    // Build gentle elastic tension past the chapter's calm center dwell zone.
    const computePull = (target: number) => {
      if (requested !== undefined || nextApproach > 0.05) return 0;
      let local = rawProgress * count - (target + 0.5);
      if (target === 0) local = Math.max(0, local);
      if (target === count - 1) local = Math.min(0, local);
      const mag = Math.max(0, Math.min(1, (Math.abs(local) - 0.26) / (0.24 + hysteresis)));
      return Math.sign(local) * smootherstep(mag);
    };

    if (snap) {
      approach = targetApproach = scrollY <= 0 ? 1 : nextApproach;
      appVel = 0;
      position = targetPos = value;
      posVel = 0;
      pull = targetPull = computePull(value);
      pullVel = 0;
      display(Math.max(0, Math.min(count - 1, Math.round(position))));
      paint();
      return;
    }

    targetApproach = nextApproach;

    if (requested !== undefined) {
      targetPull = 0;
      if (value !== requested) {
        kick();
        return;
      }
      requested = undefined;
    }

    if (Math.abs(value - position) > 1.1) {
      // A fast fling can skip chapters. Never play the skipped demos in sequence.
      position = value;
      posVel = 0;
    }
    targetPos = value;
    targetPull = computePull(value);
    kick();
  }

  function measure() {
    const playground = root.querySelector<HTMLElement>(".playground")!;
    const shift = (root.offsetWidth - playground.offsetWidth) / 2;
    wrapper.style.setProperty("--shift", shift + "px");
    // Fit the initial product view below the hero, then return to native demo size.
    const top = wrapper.getBoundingClientRect().top + scrollY;
    const height = (innerHeight - top - 22) / playground.offsetHeight - .04;
    const scale = Math.min(shift < 1 ? 1 : 1.13, Math.max(.74, height / .86));
    const angle = Math.acos(Math.max(.64, Math.min(.86, height / scale)));
    wrapper.style.setProperty("--hero-scale", String(scale));
    wrapper.style.setProperty("--hero-angle", angle + "rad");
    const available = innerHeight - root.offsetHeight;
    pin = Math.max(76, Math.min(innerHeight * .32, (available + 52) / 2));
    // The desktop starts centered and reaches its column when the tour pins.
    entranceDistance = Math.max(1, top - pin);
    travel =
      !reduce.matches && available >= 110 && innerWidth > 540
        ? Math.round(Math.min(3400, Math.max(2200, innerHeight * 3.1)))
        : 0;
    wrapper.style.setProperty("--pin", pin + "px");
    wrapper.style.setProperty("--travel", travel + "px");
    wrapper.classList.toggle("pinned", !!travel);

    if (chapter < 0) display(0);
    if (!travel) {
      cancelAnimationFrame(frame);
      frame = 0;
      requested = undefined;
      position = targetPos = Math.max(0, chapter);
      posVel = 0;
      approach = targetApproach = 0;
      appVel = 0;
      pull = targetPull = 0;
      pullVel = 0;
    }
    alignSelection();
    update(!initialized);
    initialized = true;
  }

  function go(index: number) {
    if (index === chapter && Math.abs(targetPos - chapter) < 0.01) return;
    const direction = Math.sign(index - chapter);
    if (reduce.matches || !travel) {
      if (screen.inert) root.scrollIntoView({ block: "center", behavior: reduce.matches ? "instant" : "smooth" });
      position = targetPos = index;
      posVel = 0;
      display(index, true);
      paint();
      if (!reduce.matches) {
        chapters[index].animate(
          [
            { opacity: 0, transform: `translateY(${direction * 24}px)`, filter: "blur(5px)" },
            { opacity: 1, transform: "none", filter: "blur(0px)" },
          ],
          { duration: 280, easing: "cubic-bezier(0.19, 1, 0.22, 1)" },
        );
      }
    } else {
      requested = index;
      // A direct selection must not activate intervening chapters.
      position = targetPos = index;
      posVel = 0;
      display(index, true);
      paint();
      const targetTop =
        wrapper.getBoundingClientRect().top - pin + chapterToProgress(index) * travel;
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
  new ResizeObserver(measure).observe(root);
  window.addEventListener("resize", measure);
  measure();
  requestAnimationFrame(() => nav.classList.add("ready"));
  return () => {
    action.textContent = actionLabel();
  };
}
