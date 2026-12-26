// The desktop pictures behind a right click on the wallpaper. The first one is there from the start.
import { base } from "./draw";
export const wallpapers = [
  { name: "Sonoma", picture: "sonoma", blur: "sonoma-blur" },
  ...["Valley", "Stars", "Sunset", "Dusk"].map(name => ({ name, picture: `photos/${name.toLowerCase()}-wide`, blur: `photos/${name.toLowerCase()}-blur` })),
];
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const url = (file: string) => `url("${base}/desktop/${file}.webp")`;
let latest = 0;

/** Fades to another picture. The light around the laptop dims and comes back in the new colors. */
export async function hang(desktop: HTMLElement, macbook: HTMLElement, index: number) {
  const mine = ++latest, { picture, blur } = wallpapers[index];
  await Promise.allSettled([picture, blur].map(name => Object.assign(new Image(), { src: `${base}/desktop/${name}.webp` }).decode()));
  if (mine !== latest) return;
  const old = document.createElement("span");
  old.className = "old-wallpaper";
  old.style.backgroundImage = desktop.style.backgroundImage;
  desktop.style.backgroundImage = url(picture);
  if (reduced.matches) return macbook.style.setProperty("--blurred", url(blur));
  desktop.prepend(old);
  old.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: "ease-in-out", fill: "forwards" }).onfinish = () => old.remove();
  macbook.classList.add("dimmed");
  setTimeout(() => {
    if (mine !== latest) return;
    macbook.style.setProperty("--blurred", url(blur));
    macbook.classList.remove("dimmed");
  }, 420);
}
