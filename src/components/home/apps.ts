// Makes the windows drawn by `windows.ts` work: presses, and typing where an app has a text field.
import { apps, length, type App, type Env } from "./windows";
import { play } from "./effects";
import { surprise } from "../../analytics";

interface Live { app: App; state: any; env: Env }
const live = new WeakMap<HTMLElement, Live>();
const playing = new Set<HTMLElement>();
const touch = matchMedia("(pointer: coarse)");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// Presses whose icon answers with a small pop, and the part of the control that is the icon.
const pops: Record<string, string> = { love: "svg", play: "svg", skip: "svg", check: "::before", file: "svg" };
let field: HTMLElement | undefined;

function open(surface: HTMLElement): Live {
  let entry = live.get(surface);
  if (entry) return entry;
  const app = apps[surface.dataset.window!], state = app.state(surface.dataset.variant);
  if ("hosted" in state && surface.dataset.hosted) Object.assign(state, { hosted: true, next: Number(surface.dataset.hosted) });
  entry = {
    app, state,
    env: {
      rift: (verb, argument) => !surface.dispatchEvent(new CustomEvent("rift-command", { bubbles: true, cancelable: true, detail: { verb, argument } })),
      open: app => !surface.dispatchEvent(new CustomEvent("rift-open", { bubbles: true, cancelable: true, detail: app })),
      close: () => surface.querySelector<HTMLElement>('[data-light="close"]')?.click(),
      effect(name) {
        surprise(name);
        play(surface, name);
      },
      found: surprise,
      windows() {
        const query = new CustomEvent("rift-windows", { bubbles: true, detail: { names: [surface.dataset.window!] } });
        surface.dispatchEvent(query);
        return query.detail.names;
      },
      later: (delay, change) => void setTimeout(() => { change(); draw(surface); }, delay),
    },
  };
  live.set(surface, entry);
  return entry;
}

function draw(surface: HTMLElement) {
  const { app, state } = live.get(surface)!;
  const title = app.title(state);
  // An effect outlives what it is drawn over.
  const effect = surface.querySelector(":scope > .effect");
  surface.innerHTML = app.html(state);
  if (effect) surface.append(effect);
  if (surface.dataset.title !== title) {
    surface.dataset.title = title;
    surface.dispatchEvent(new CustomEvent("window-title", { bubbles: true, detail: title }));
  }
}

export function stopTyping() {
  field?.classList.remove("typing");
  field = undefined;
}
function startTyping(surface: HTMLElement) {
  if (field !== surface) stopTyping();
  field = surface;
  surface.classList.add("typing");
}
function press(surface: HTMLElement, key: string) {
  const { app, state, env } = open(surface);
  const handled = app.type!(state, key, env);
  if (handled) draw(surface);
  return handled;
}
/** Types into a window at a readable pace. Stops if `going` turns false. */
export async function typeInto(surface: HTMLElement, text: string, going = () => true) {
  surface.classList.add("typing");
  for (const key of text) {
    if (!going()) break;
    press(surface, key === "\n" ? "Enter" : key);
    await new Promise(done => setTimeout(done, key === " " ? 80 : 42));
  }
  if (field !== surface) surface.classList.remove("typing");
}

document.addEventListener("click", event => {
  const target = (event.target as Element).closest<HTMLElement>("[data-do]");
  const surface = target?.closest<HTMLElement>(".surface");
  // A slide has to be in the middle first.
  if (!target || !surface || surface.closest(".slide:not(.active)")) return;
  const { app, state, env } = open(surface);
  let [name, value = ""] = target.dataset.do!.split(/:(.*)/s);
  if (name === "prompt" && touch.matches) name = "run";
  if (name === "seek") {
    const bar = target.getBoundingClientRect();
    value = String(Math.max(0, Math.min(1, (event.clientX - bar.left) / bar.width)));
  }
  if (name === "side") value = String(!surface.querySelector<HTMLElement>(".side")!.offsetWidth);
  app.act?.(state, name, value, env);
  if (name === "city") surprise("weather");
  draw(surface);
  if (pops[name] && !reduced.matches) {
    const pressed = surface.querySelector(`[data-do="${CSS.escape(target.dataset.do!)}"]`), mark = pops[name] === "::before";
    (mark ? pressed : pressed?.querySelector("svg"))?.animate([{ scale: .6 }, { scale: 1.22, offset: .5 }, { scale: 1 }],
      { duration: 340, easing: "cubic-bezier(.3,.7,.4,1)", ...(mark && { pseudoElement: "::before" }) });
  }
  if ("playing" in state) state.playing ? playing.add(surface) : playing.delete(surface);
  if (["prompt", "write", "new"].includes(name)) {
    const sample = app.sample?.(state);
    if (!touch.matches) startTyping(surface);
    // Without a keyboard, selecting a text field types something short instead.
    else if (sample && !surface.classList.contains("typing")) void typeInto(surface, sample);
  } else if (field === surface && name !== "run") stopTyping();
});

document.addEventListener("pointerdown", event => {
  if (field && !field.contains(event.target as Node)) stopTyping();
});
// Before the demo's own shortcuts, so typing an O does not open Overview.
function onKey(event: KeyboardEvent) {
  if (!field || event.metaKey || event.ctrlKey || event.altKey) return;
  const box = field.getBoundingClientRect(), active = document.activeElement;
  const elsewhere = active && active !== document.body && !active.contains(field);
  if (elsewhere || !box.width || box.bottom < 0 || box.top > innerHeight) return stopTyping();
  if (event.type === "keydown") {
    if (event.key === "Escape") stopTyping();
    else if (!press(field, event.key)) return;
  } else if (event.key !== " " && event.key !== "Enter") return;
  event.preventDefault();
  event.stopPropagation();
}
document.addEventListener("keydown", onKey, { capture: true });
// A window is a button, which would otherwise be pressed as the space bar comes up.
document.addEventListener("keyup", onKey, { capture: true });

document.addEventListener("rift-reset", event => {
  stopTyping();
  (event.target as Element).querySelectorAll<HTMLElement>(".surface").forEach(surface => {
    live.delete(surface);
    playing.delete(surface);
    open(surface);
    draw(surface);
  });
});

setInterval(() => {
  for (const surface of playing) {
    const { state, app, env } = live.get(surface)!;
    if (!surface.isConnected || surface.closest("[hidden]") || !surface.offsetWidth) continue;
    if (++state.at >= length(state)) {
      app.act!(state, "skip", "1", env);
      draw(surface);
    } else surface.querySelector<HTMLElement>(".seek i")?.style.setProperty("--at", String(state.at / length(state)));
  }
}, 1000);
