// Critically-damped scroll choreography for the Rift homepage.
// Uses native scroll positions (no wheel hijacking) and disables itself
// whenever prefers-reduced-motion: reduce is active.

const smootherstep = (t: number) => t * t * t * (t * (6 * t - 15) + 10);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

interface Tracked {
  el: HTMLElement;
  stage: boolean;
  compact: boolean;
  card: HTMLElement | null;
  pin: number;
  travel: number;
  enter: number;
  enterVel: number;
  targetEnter: number;
  drift: number;
  driftVel: number;
  targetDrift: number;
  hold: number;
  holdVel: number;
  targetHold: number;
  lastEnter: number;
  lastDrift: number;
  lastHold: number;
}

export function setupScroll(home: HTMLElement) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const desktop = matchMedia("(min-width: 60.01rem)");
  const items: Tracked[] = [...home.querySelectorAll<HTMLElement>("[data-stage], [data-scrub]")].map(el => ({
    el,
    stage: el.hasAttribute("data-stage"),
    compact: el.dataset.stage === "compact",
    card: el.hasAttribute("data-stage") ? (el.firstElementChild as HTMLElement | null) : null,
    pin: 0,
    travel: 0,
    enter: 1,
    enterVel: 0,
    targetEnter: 1,
    drift: 0,
    driftVel: 0,
    targetDrift: 0,
    hold: 0,
    holdVel: 0,
    targetHold: 0,
    lastEnter: -1,
    lastDrift: Number.NaN,
    lastHold: -1,
  }));

  let heroExit = 0;
  let heroVel = 0;
  let targetHero = 0;
  let lastHero = -1;
  let frame = 0;
  let previousTime = 0;
  let initialized = false;

  const setVar = (el: HTMLElement, name: string, value: number) => {
    el.style.setProperty(name, value.toFixed(4));
  };

  function resetAll() {
    cancelAnimationFrame(frame);
    frame = 0;
    previousTime = 0;
    home.classList.remove("scroll-ready");
    home.style.removeProperty("--hero-exit");
    lastHero = -1;
    for (const item of items) {
      item.travel = 0;
      item.pin = 0;
      item.el.classList.remove("is-staged");
      item.el.style.removeProperty("--stage-pin");
      item.el.style.removeProperty("--stage-travel");
      item.el.style.removeProperty("--enter");
      item.el.style.removeProperty("--drift");
      item.el.style.removeProperty("--hold");
      item.lastEnter = -1;
      item.lastDrift = Number.NaN;
      item.lastHold = -1;
    }
  }

  function computeTargets() {
    const vh = innerHeight || 1;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - vh);
    const heroSpan = Math.max(240, vh * 0.48);
    targetHero = smootherstep(clamp(scrollY / heroSpan, 0, 1));

    for (const item of items) {
      const rect = item.el.getBoundingClientRect();
      if (item.stage && item.travel > 0) {
        // Approach from bottom of viewport until pinned at item.pin.
        const approachSpan = Math.max(180, vh - item.pin);
        const rawEnter = clamp((vh - rect.top) / approachSpan, 0, 1);
        item.targetEnter = smootherstep(rawEnter);

        const offset = item.pin - rect.top;
        const rawHold = clamp(offset / item.travel, 0, 1);
        item.targetHold = smootherstep(rawHold);

        if (offset < 0) {
          // Approaching the sticky detent.
          item.targetDrift = clamp(offset / Math.max(200, vh * 0.85), -1, 0) * 0.82 - 0.18;
        } else if (offset <= item.travel) {
          // Inside the sticky dwell: subtle tactile glide while the card holds still.
          item.targetDrift = -0.18 + rawHold * 0.36;
        } else {
          // Releasing past the detent.
          const after = offset - item.travel;
          item.targetDrift = 0.18 + clamp(after / Math.max(200, vh * 0.85), 0, 1) * 0.82;
        }
      } else {
        const minTop = rect.top + scrollY - maxScroll;
        const start = vh * 1.02;
        const end = Math.min(start - 80, Math.max(vh * 0.56, minTop + 24));
        const rawEnter = clamp((start - rect.top) / Math.max(80, start - end), 0, 1);
        item.targetEnter = smootherstep(rawEnter);

        const center = rect.top + rect.height * 0.5;
        item.targetDrift = clamp((vh * 0.5 - center) / Math.max(240, vh * 0.78), -1, 1);
        item.targetHold = 0;
      }
    }
  }

  function flush() {
    if (Math.abs(heroExit - lastHero) >= 0.0005) {
      lastHero = heroExit;
      setVar(home, "--hero-exit", heroExit);
    }
    for (const item of items) {
      if (Math.abs(item.enter - item.lastEnter) >= 0.0005) {
        item.lastEnter = item.enter;
        setVar(item.el, "--enter", item.enter);
      }
      if (Number.isNaN(item.lastDrift) || Math.abs(item.drift - item.lastDrift) >= 0.0005) {
        item.lastDrift = item.drift;
        setVar(item.el, "--drift", item.drift);
      }
      if (item.stage && Math.abs(item.hold - item.lastHold) >= 0.0005) {
        item.lastHold = item.hold;
        setVar(item.el, "--hold", item.hold);
      }
    }
  }

  function stepSpring(now: number) {
    frame = 0;
    const dt = previousTime ? Math.min(0.032, Math.max(0.001, (now - previousTime) / 1000)) : 0.016;
    previousTime = now;

    // Critically damped Apple weight (ζ ≈ 1.02): viscous, zero overshoot.
    const k = 170;
    const c = 26.6;
    let active = false;

    const heroAccel = (targetHero - heroExit) * k - heroVel * c;
    heroVel += heroAccel * dt;
    heroExit += heroVel * dt;
    if (Math.abs(targetHero - heroExit) < 0.0008 && Math.abs(heroVel) < 0.002) {
      heroExit = targetHero;
      heroVel = 0;
    } else {
      active = true;
    }

    for (const item of items) {
      const eAccel = (item.targetEnter - item.enter) * k - item.enterVel * c;
      item.enterVel += eAccel * dt;
      item.enter += item.enterVel * dt;
      if (Math.abs(item.targetEnter - item.enter) < 0.0008 && Math.abs(item.enterVel) < 0.002) {
        item.enter = item.targetEnter;
        item.enterVel = 0;
      } else {
        active = true;
      }

      const dAccel = (item.targetDrift - item.drift) * k - item.driftVel * c;
      item.driftVel += dAccel * dt;
      item.drift += item.driftVel * dt;
      if (Math.abs(item.targetDrift - item.drift) < 0.0008 && Math.abs(item.driftVel) < 0.002) {
        item.drift = item.targetDrift;
        item.driftVel = 0;
      } else {
        active = true;
      }

      if (item.stage) {
        const hAccel = (item.targetHold - item.hold) * k - item.holdVel * c;
        item.holdVel += hAccel * dt;
        item.hold += item.holdVel * dt;
        if (Math.abs(item.targetHold - item.hold) < 0.0008 && Math.abs(item.holdVel) < 0.002) {
          item.hold = item.targetHold;
          item.holdVel = 0;
        } else {
          active = true;
        }
      }
    }

    flush();
    if (active) {
      frame = requestAnimationFrame(stepSpring);
    } else {
      previousTime = 0;
    }
  }

  function update(snap = false) {
    if (reduce.matches) return;
    computeTargets();
    if (snap) {
      heroExit = targetHero;
      heroVel = 0;
      for (const item of items) {
        item.enter = item.targetEnter;
        item.enterVel = 0;
        item.drift = item.targetDrift;
        item.driftVel = 0;
        item.hold = item.targetHold;
        item.holdVel = 0;
      }
      flush();
      return;
    }
    if (!frame) {
      previousTime = performance.now();
      frame = requestAnimationFrame(stepSpring);
    }
  }

  function measure() {
    if (reduce.matches) {
      resetAll();
      return;
    }
    home.classList.add("scroll-ready");
    const vh = innerHeight;
    for (const item of items) {
      if (!item.stage || !item.card) continue;
      const height = item.card.offsetHeight;
      const headroom = vh - height;
      // Only add a sticky detent when the showcase fits with header + bottom breathing room.
      if (desktop.matches && headroom >= 88 && height > 0) {
        item.pin = Math.round(clamp((headroom + 52) / 2, 60, Math.max(60, headroom - 24)));
        const factor = item.compact ? 0.24 : 0.32;
        const maxTravel = item.compact ? 250 : 330;
        item.travel = Math.round(clamp(vh * factor, 175, maxTravel));
        item.el.classList.add("is-staged");
        item.el.style.setProperty("--stage-pin", `${item.pin}px`);
        item.el.style.setProperty("--stage-travel", `${item.travel}px`);
      } else {
        item.pin = 0;
        item.travel = 0;
        item.el.classList.remove("is-staged");
        item.el.style.removeProperty("--stage-pin");
        item.el.style.removeProperty("--stage-travel");
      }
    }
    update(!initialized);
    initialized = true;
  }

  window.addEventListener("scroll", () => update(false), { passive: true });
  window.addEventListener("resize", measure);
  reduce.addEventListener("change", () => {
    initialized = false;
    measure();
  });
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(() => measure());
    for (const item of items) {
      if (item.card) ro.observe(item.card);
    }
  }
  measure();
}
