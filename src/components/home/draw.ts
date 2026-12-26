// What every app in the demo's windows is made of: its contract with the page, and its shared parts.
import type { Effect } from "./effects";
export { icons } from "./icons";

export const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** What an app can ask of the page around it. */
export interface Env {
  /** Runs a rift-cli command against the desktop this window is on. False if nothing took it. */
  rift(verb: string, argument: string): boolean;
  /** The windows a query lists. */
  windows(): string[];
  /** Opens an app on the desktop this window is on. False if there is no such app. */
  open(app: string): boolean;
  /** Presses the window's own close button. */
  close(): void;
  /** Plays a Messages effect over the window. */
  effect(name: Effect): void;
  /** Notes that someone came across something hidden. */
  found(name: string): void;
  later(delay: number, change: () => void): void;
}
export interface App<State = any> {
  /** The first state. `variant` picks what the window opens with, so two windows of an app need not match. */
  state(variant?: string): State;
  html(state: State): string;
  title(state: State): string;
  act?(state: State, name: string, value: string, env: Env): void;
  /** Handles a key while the window's text field is active. False leaves the key to the page. */
  type?(state: State, key: string, env: Env): boolean;
  /** Typed for visitors without a keyboard. */
  sample?(state: State): string;
}

export const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const lights = (kind = "") => `<span class="lights ${kind}"><i data-light="close"></i><i data-light="minimize"></i><i data-light="zoom"></i></span>`;
export const icon = (path: string) => `<svg viewBox="0 0 256 256"><path d="${path}"/></svg>`;
/** Something to press. The window is already a button, so its parts are plain elements. */
export const press = (action: string, content: string, kind = "") => `<span data-do="${action}" class="${kind}">${content}</span>`;
export const caret = `<u class="caret"></u>`;
export const photo = (name: string, kind = "") => `<img src="${base}/desktop/${name}.webp" alt="" draggable="false" loading="lazy" class="${kind}">`;
