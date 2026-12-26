// Shortcuts on the page go down with the keys on your keyboard.
const chords = [...document.querySelectorAll<HTMLElement>(".chord")].map(chord => {
  const caps = [...chord.querySelectorAll<HTMLElement>("kbd")];
  return { chord, caps, keys: caps.map(cap => cap.dataset.key!) };
});
const modifiers = { Control: "ctrlKey", Alt: "altKey", Shift: "shiftKey", Meta: "metaKey" } as const;
let key = "";

function show(event?: KeyboardEvent) {
  const held = new Set(event ? Object.entries(modifiers).filter(([, flag]) => event[flag]).map(([name]) => name) : []);
  // A lone Shift or Command is somebody typing or using the browser.
  const listening = held.has("Alt") || held.has("Control");
  for (const { chord, caps, keys } of chords) {
    const wanted = keys.filter(name => name in modifiers);
    const possible = listening && [...held].every(name => wanted.includes(name));
    const matches = (name: string) => name === key || (name === "Arrow" && key.startsWith("Arrow"));
    caps.forEach((cap, i) => cap.classList.toggle("down", possible && (held.has(keys[i]) || (held.size === wanted.length && matches(keys[i])))));
    chord.classList.toggle("hit", possible && held.size === wanted.length && keys.length === wanted.length + 1 && matches(keys.at(-1)!));
  }
}
if (chords.length) {
  document.addEventListener("keydown", event => {
    if (event.repeat) return;
    if (!(event.key in modifiers)) key = event.code;
    show(event);
  }, { capture: true });
  document.addEventListener("keyup", event => {
    if (event.code === key) key = "";
    show(event);
  }, { capture: true });
  // macOS does not report keys released in another app.
  addEventListener("blur", () => { key = ""; show(); });
}
