// The easings live in `Homepage.astro` as custom properties. Script animations read the same ones.
const read = (name: string) => getComputedStyle(document.querySelector(".rift-home")!).getPropertyValue(name).trim();

/** Follows something the visitor did: quick to answer, slow to rest, no overshoot. */
export const settle = () => ({ duration: 520, easing: read("--settle") });
/** For changes the page makes by itself, slow enough at both ends to follow. */
export const travel = (duration: number) => ({ duration, easing: read("--travel-ease") });
