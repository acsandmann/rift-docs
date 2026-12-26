// The pages Safari can open in the demo: the layout guides on this site, Rift on GitHub, and a few
// short encyclopedia articles written for the demo.
import { icon, icons, photo, press } from "./draw";

type Page = { title: string } & (
  | { site: "docs"; name: string; text: string[] }
  | { site: "github"; folder: string; files: [name: string, subject: string][] }
  | { site: "wiki"; portrait?: [file: string, caption: string]; intro: string; sections: [heading: string, text: string][] }
);
export const home = { docs: "rift.software", github: "github.com", wiki: "en.wikipedia.org" };

const link = (id: string, text: string) => press(`go:${id}`, text, "a");
export const pages: Record<string, Page> = {
  traditional: { site: "docs", title: "Traditional layout", name: "traditional", text: ["Traditional is Rift’s default layout. It arranges windows in horizontal and vertical groups.", "Groups can contain other groups, giving you control over how the screen is divided."] },
  bsp: { site: "docs", title: "BSP layout", name: "bsp", text: ["BSP divides the screen into two regions, then divides those regions again as you add windows.", "It works well when several windows should share the screen."] },
  "master-stack": { site: "docs", title: "Master-stack layout", name: "master_stack", text: ["Master-stack divides the tiled area into two parts. One window occupies the left 60% and the others share the right side.", "For example, keep an editor in the main area and terminals beside it."] },
  stack: { site: "docs", title: "Stack layout", name: "stack", text: ["Stack overlaps windows, leaving an edge of each visible. Focus a window to bring it forward.", "It is useful for a few related documents when you only need to read one at a time."] },
  scrolling: { site: "docs", title: "Scrolling layout", name: "scrolling", text: ["Scrolling arranges windows in a horizontal row of columns. The row can extend beyond the display.", "Move focus left or right to bring another column into view."] },
  floating: { site: "docs", title: "Floating layout", name: "floating", text: ["Choose Floating for a workspace where you want to position every window yourself.", "Rift leaves each window where you put it."] },

  github: { site: "github", title: "acsandmann/rift", folder: "", files: [
    ["crates", "chore: purge redundant, flaky, and low-value tests"], ["src", "refactor(sys): simplify platform utilities"],
    ["Cargo.toml", "refactor(sys): simplify platform utilities"], ["LICENSE", "lol"],
    ["README.md", "chore: rift.software"], ["build.rs", "feat: bundle rift as .App"],
    ["rift.default.toml", "feat: add a highlight style for the active binding mode"],
  ] },
  "github/src": { site: "github", title: "rift/src", folder: "src", files: [
    ["actor", "refactor(sys): simplify platform utilities"], ["bin", "refactor(sys): simplify platform utilities"],
    ["common", "chore: purge redundant, flaky, and low-value tests"], ["layout_engine", "chore: purge redundant, flaky, and low-value tests"],
    ["model", "chore: purge redundant, flaky, and low-value tests"], ["sys", "refactor(sys): simplify platform utilities"],
    ["ui", "chore: purge redundant, flaky, and low-value tests"], ["lib.rs", "feat: space actor"],
  ] },
  "github/crates": { site: "github", title: "rift/crates", folder: "crates", files: [
    ["rift-client", "chore: purge redundant, flaky, and low-value tests"], ["rift-config-derive", "chore: fmt+.lock"],
    ["rift-protocol", "chore: purge redundant, flaky, and low-value tests"],
  ] },

  engine: { site: "wiki", title: "Analytical Engine",
    intro: `The <b>Analytical Engine</b> was a general-purpose mechanical computer designed by ${link("babbage", "Charles Babbage")}. He first described it in 1837, as the successor to his Difference Engine. It was never completed.`,
    sections: [
      ["Design", "The store held numbers and the mill worked on them, much as memory and a processor do today. Programs arrived on punched cards, an idea taken from the Jacquard loom, and could loop and branch."],
      ["Programs", `${link("lovelace", "Ada Lovelace")} published a method for computing the Bernoulli numbers with it in 1843.`],
    ] },
  lovelace: { site: "wiki", title: "Ada Lovelace", portrait: ["lovelace", "Portrait by Margaret Carpenter, 1836"],
    intro: `<b>Ada Lovelace</b> (1815–1852) was an English mathematician known for her work on the ${link("engine", "Analytical Engine")}. She saw that it could be used for more than calculation.`,
    sections: [["Notes", "In 1843 she translated Luigi Menabrea’s article on the engine and added seven notes, lettered A to G. Together they are about three times as long as the article."],
      ["Music", "She suggested that if the rules of harmony could be written down, the engine might compose pieces of any length or complexity."]] },
  babbage: { site: "wiki", title: "Charles Babbage",
    intro: `<b>Charles Babbage</b> (1791–1871) was an English mathematician and inventor. He began the Difference Engine in the 1820s, then turned to the more ambitious ${link("engine", "Analytical Engine")}.`,
    sections: [["Difference Engine", "It was meant to compute and print mathematical tables without mistakes. The Science Museum in London built one from his drawings, and it worked."],
      ["Later life", `He kept refining his designs until his death. ${link("lovelace", "Ada Lovelace")} described what they could do.`]] },
};
const guides = Object.keys(pages).filter(id => pages[id].site === "docs");
const articles = Object.keys(pages).filter(id => pages[id].site === "wiki");

export function site(now: string): string {
  const page = pages[now];
  if (page.site === "docs") {
    const next = guides[(guides.indexOf(now) + 1) % guides.length];
    return `
  <span class="side"><span class="logo">rift</span><b>Layouts</b>${guides.map(id => press(`go:${id}`, pages[id].title.replace(" layout", ""), id === now ? "link on" : "link")).join("")}</span>
  <span class="main"><span class="article"><strong>${page.title}</strong>${page.text.map(text => `<span>${text}</span>`).join("")}
    <b>Try it</b><code>rift-cli execute workspace set-layout ${page.name}</code>
    <b>Set it up</b><code>[settings.layout]\nmode = <i>"${page.name}"</i></code>
    ${press(`go:${next}`, `${pages[next].title} ›`, "a next")}</span></span>`;
  }
  if (page.site === "wiki") return `
  <span class="side"><b>History of computing</b>${articles.map(id => press(`go:${id}`, pages[id].title, id === now ? "link on" : "link")).join("")}</span>
  <span class="main"><span class="article"><strong>${page.title}</strong>${page.portrait ? `<span class="portrait">${photo(page.portrait[0])}<small>${page.portrait[1]}</small></span>` : ""}<span>${page.intro}</span>${page.sections.map(([heading, text]) => `<b>${heading}</b><span>${text}</span>`).join("")}</span></span>`;
  const folder = `<i class="folder">${icon(icons.folder)}</i>`, file = icon(icons.file);
  return `
  <span class="main"><span class="repo">${page.folder ? `<b>${link("github", "rift")} / ${page.folder}</b>` : `<b>acsandmann / rift</b><span class="about">A tiling window manager for macOS. ${link("scrolling", "rift.software")}</span>`}
    <span class="files">${page.folder ? press("go:github", `${folder}<span>..</span>`) : ""}${page.files.map(([name, subject]) => {
      const row = `${name.includes(".") || name === "LICENSE" ? file : folder}<span>${name}</span><small>${subject}</small>`, id = `github/${name}`;
      return id in pages && !page.folder ? press(`go:${id}`, row) : `<span>${row}</span>`;
    }).join("")}</span>
    ${page.folder ? "" : `<span class="readme"><b>rift</b><span>rift is a tiling window manager for macOS that focuses on performance and usability.</span></span>`}</span></span>`;
}
