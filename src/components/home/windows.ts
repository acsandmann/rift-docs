// The apps in the demo's windows. Each one keeps its own state and draws itself from it, so the
// server render and every later change share one description. `apps.ts` connects them to the page.
import { source } from "./source";

const base = import.meta.env.BASE_URL.replace(/\/$/, "");

/** What an app can ask of the page around it. */
export interface Env {
  /** Runs a rift-cli command against the desktop this window is on. False if nothing took it. */
  rift(verb: string, argument: string): boolean;
  /** The windows a query lists. */
  windows(): string[];
  later(delay: number, change: () => void): void;
}
export interface App<State = any> {
  state(): State;
  html(state: State): string;
  title(state: State): string;
  act?(state: State, name: string, value: string, env: Env): void;
  /** Handles a key while the window's text field is active. False leaves the key to the page. */
  type?(state: State, key: string, env: Env): boolean;
  /** Typed for visitors without a keyboard. */
  sample?(state: State): string;
}

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lights = (kind = "") => `<span class="lights ${kind}"><i data-light="close"></i><i data-light="minimize"></i><i data-light="zoom"></i></span>`;
const icon = (path: string) => `<svg viewBox="0 0 24 24"><path d="${path}"/></svg>`;
/** Something to press. The window is already a button, so its parts are plain elements. */
const press = (action: string, content: string, kind = "") => `<span data-do="${action}" class="${kind}">${content}</span>`;
const caret = `<u class="caret"></u>`;
const icons = {
  sidebar: "M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2M9 4v16",
  back: "M14.5 5l-7 7 7 7",
  forward: "M9.5 5l7 7-7 7",
  compose: "M12 4H6Q4 4 4 6v12q0 2 2 2h12q2 0 2-2v-6M9.5 14.5l.7-3.2L18.5 3l2.6 2.6-8.4 8.3-3.2.6Z",
  trash: "M4 6.5h16M9 6V4h6v2M6 6.5l1 14h10l1-14M10 10.5v6m4-6v6",
  archive: "M3 4h18v4H3zM4.5 8v12h15V8M9.5 12h5",
  branch: "M6 5v14M6 13c8 0 11-1 11-6M6 3.5a1.5 1.5 0 1 0 .01 0M17 4a1.5 1.5 0 1 0 .01 0M6 18.5a1.5 1.5 0 1 0 .01 0",
};

// Zed, with a few patterns standing in for a highlighter.
const highlight = (line: string) => escape(line).replace(
  /(\/\/.*)|\b(fn|pub|crate|impl|struct|enum|let|mut|if|else|match|return|self|move)\b|\b(f64|bool|usize|Option|Some|None|[A-Z][a-z]\w*)\b|\b([A-Z_]{3,}|\d[\d.]*)\b|\b(\w+)(?=\()/g,
  (all, comment, keyword, type, value) => `<i class="${comment ? "c" : keyword ? "k" : type ? "t" : value ? "n" : "f"}">${all}</i>`);
const tree = [
  ["layout_engine", 0, ""], ["systems", 1, "layout_engine"],
  ["bsp.rs", 2, "systems"], ["master_stack.rs", 2, "systems"], ["scrolling.rs", 2, "systems"], ["stack.rs", 2, "systems"],
  ["floating.rs", 1, "layout_engine"],
] as const;
const zed: App<{ file: string; open: string[]; closed: string[]; line: number; side?: boolean }> = {
  state: () => ({ file: "scrolling.rs", open: ["scrolling.rs", "bsp.rs"], closed: [], line: 21 }),
  title: state => state.file,
  html(state) {
    const { path, start, text } = source[state.file];
    const lines = text.split("\n");
    const hidden = (parent: string): boolean => !!parent && (state.closed.includes(parent) || hidden(tree.find(([name]) => name === parent)![2]));
    return `<span class="bar">${lights()}<span>rift</span><span class="dim">${icon(icons.branch)}main</span></span>
<span class="split ${state.side === undefined ? "" : state.side ? "open" : "shut"}">
  <span class="side">${tree.filter(([, , parent]) => !hidden(parent)).map(([name, depth]) => {
    const folder = !name.includes(".");
    return `<span data-do="${folder ? "fold" : "file"}:${name}" class="${folder ? "dir" : name === state.file ? "on" : ""} ${state.closed.includes(name) ? "folded" : ""}" style="--in:${depth}">${name}</span>`;
  }).join("")}</span>
  <span class="main">
    <span class="tabs">${state.open.map(name => press(`file:${name}`, `${name}${state.open.length > 1 ? press(`shut:${name}`, "×", "x") : ""}`, name === state.file ? "on" : "")).join("")}</span>
    <span class="crumbs">${path}</span>
    <span class="code">${lines.map((line, i) => press(`line:${i}`, `<i class="g">${start + i}</i>${highlight(line)}`, i === state.line ? "on" : "")).join("")}</span>
  </span>
</span>
<span class="foot">${press("side", icon(icons.sidebar))}<span>${start + state.line}:${(lines[state.line] ?? "").length + 1}</span><span>Rust</span></span>`;
  },
  act(state, name, value) {
    if (name === "file") {
      if (!state.open.includes(value)) state.open.push(value);
      if (state.file !== value) state.line = 0;
      state.file = value;
      // The tab bar holds three.
      if (state.open.length > 3) state.open.splice(state.open.findIndex(file => file !== value), 1);
    } else if (name === "shut") {
      const at = state.open.indexOf(value);
      state.open.splice(at, 1);
      if (state.file === value) {
        state.file = state.open[Math.min(at, state.open.length - 1)];
        state.line = 0;
      }
    } else if (name === "fold") {
      state.closed = state.closed.includes(value) ? state.closed.filter(folder => folder !== value) : [...state.closed, value];
    } else if (name === "line") state.line = Number(value);
    else if (name === "side") state.side = value === "true";
  },
};

// The commands Rift's own Terminal examples use, and enough of a shell to look around.
const names = "rift-cli query windows | jq -r '.[].app_name'";
const suggestions = [
  "rift-cli execute workspace set-layout bsp",
  names,
  "rift-cli execute workspace set-layout master_stack",
  "rift-cli execute workspace set-layout scrolling",
  "rift-cli execute workspace set-layout traditional",
];
const terminal: App<{ log: [string, string][]; line: string; next: number; hosted: boolean }> = {
  state: () => ({
    log: [["cargo build --release", "<b>   Compiling</b> rift-wm v0.9.4\n<b>    Finished</b> `release` profile [optimized] in 41.27s"]],
    line: "", next: 0, hosted: false,
  }),
  title: () => "zsh",
  html: state => `<span class="bar">${lights()}<b class="mid">rift — -zsh</b></span>
<span class="shell" data-do="prompt">${state.log.map(([command, output]) => `<span><em>rift</em> ❯ ${escape(command)}${output && "\n" + output}</span>`).join("")}<span class="line"><em>rift</em> ❯ ${escape(state.line)}${caret}${press("run", escape(suggest(state).slice(state.line.length)), "ghost")}</span></span>`,
  sample: () => "",
  act(state, name, _, env) {
    if (name !== "run") return;
    state.line = suggest(state);
    enter(state, env);
  },
  type(state, key, env) {
    if (key === "Enter") enter(state, env);
    else if (key === "Backspace") state.line = state.line.slice(0, -1);
    else if (key === "ArrowRight" || key === "Tab") state.line = suggest(state) || state.line;
    else if (key.length === 1) state.line += key;
    else return false;
    return true;
  },
};
type Shell = ReturnType<typeof terminal.state>;
function suggest({ line, next, hosted }: Shell) {
  const list = hosted ? suggestions : [names];
  return line ? [...list, "rift-cli execute workspace next", "rift-cli execute workspace prev", "clear", "help"].find(command => command.startsWith(line)) ?? "" : list[next % list.length];
}
function enter(state: Shell, env: Env) {
  const command = state.line.trim();
  state.line = "";
  if (command === "clear") {
    state.log = [];
    return;
  }
  state.log.push([command, ""]);
  if (state.log.length > 7) state.log.shift();
  if (suggestions[state.next % suggestions.length] === command || !state.hosted) state.next++;
  const entry = state.log.at(-1)!;
  const reply = (text: string) => { entry[1] = escape(text); };
  const execute = command.match(/^rift-cli execute workspace (set-layout|next|prev|switch)(?: (\S+))?$/);
  if (!command) return;
  if (command === "help") reply("Try rift-cli execute workspace set-layout bsp\n    rift-cli execute workspace next\n    rift-cli query windows");
  else if (command === "ls") reply("Cargo.toml  README.md  crates  src");
  else if (command === "pwd") reply("~/Projects/rift");
  else if (command === names) reply(env.windows().join("\n"));
  else if (command === "rift-cli query windows") reply(JSON.stringify(env.windows().map(app_name => ({ app_name }))));
  else if (execute) {
    // A real workspace change can take this window off screen, so let the command show first.
    const [, verb, argument = ""] = execute;
    env.later(120, () => {
      if (env.rift(verb, argument)) reply('"Command executed successfully"');
      else reply(verb === "set-layout" && argument ? `error: invalid value '${argument}'` : "error: no workspace here to change");
    });
  } else if (command.startsWith("rift-cli")) reply("error: unrecognized subcommand");
  else if (command.startsWith("echo ")) reply(command.slice(5));
  else reply(`zsh: command not found: ${command.split(" ")[0]}`);
}

// Safari shows the layout guides on this site.
const pages: Record<string, { title: string; name: string; text: string[] }> = {
  traditional: { title: "Traditional layout", name: "traditional", text: ["Traditional is Rift’s default layout. It arranges windows in horizontal and vertical groups.", "Groups can contain other groups, giving you control over how the screen is divided."] },
  bsp: { title: "BSP layout", name: "bsp", text: ["BSP divides the screen into two regions, then divides those regions again as you add windows.", "It works well when several windows should share the screen."] },
  "master-stack": { title: "Master-stack layout", name: "master_stack", text: ["Master-stack divides the tiled area into two parts. One window occupies the left 60% and the others share the right side.", "For example, keep an editor in the main area and terminals beside it."] },
  stack: { title: "Stack layout", name: "stack", text: ["Stack overlaps windows, leaving an edge of each visible. Focus a window to bring it forward.", "It is useful for a few related documents when you only need to read one at a time."] },
  scrolling: { title: "Scrolling layout", name: "scrolling", text: ["Scrolling arranges windows in a horizontal row of columns. The row can extend beyond the display.", "Move focus left or right to bring another column into view."] },
  floating: { title: "Floating layout", name: "floating", text: ["Choose Floating for a workspace where you want to position every window yourself.", "Rift leaves each window where you put it."] },
};
const order = Object.keys(pages);
const safari: App<{ history: string[]; at: number }> = {
  state: () => ({ history: ["scrolling"], at: 0 }),
  title: state => pages[state.history[state.at]].title,
  html(state) {
    const now = state.history[state.at], page = pages[now], next = order[(order.indexOf(now) + 1) % order.length];
    return `<span class="bar">${lights()}
  <span class="glass">${press("back", icon(icons.back), state.at ? "" : "off")}${press("forward", icon(icons.forward), state.at < state.history.length - 1 ? "" : "off")}</span>
  <span class="glass address">rift.software</span>
</span>
<span class="split page">
  <span class="side"><span class="logo">rift</span><b>Layouts</b>${order.map(id => press(`go:${id}`, pages[id].title.replace(" layout", ""), id === now ? "link on" : "link")).join("")}</span>
  <span class="main"><span class="article"><strong>${page.title}</strong>${page.text.map(text => `<span>${text}</span>`).join("")}
    <b>Try it</b><code>rift-cli execute workspace set-layout ${page.name}</code>
    <b>Set it up</b><code>[settings.layout]\nmode = <i>"${page.name}"</i></code>
    ${press(`go:${next}`, `${pages[next].title} ›`, "next")}</span></span>
</span>`;
  },
  act(state, name, value) {
    if (name === "go" && value !== state.history[state.at]) {
      state.history = [...state.history.slice(0, state.at + 1), value];
      state.at++;
    } else if (name === "back") state.at = Math.max(0, state.at - 1);
    else if (name === "forward") state.at = Math.min(state.history.length - 1, state.at + 1);
  },
};

const notes: App<{ notes: { time: string; title: string; lines: { text: string; done?: boolean }[] }[]; at: number }> = {
  state: () => ({
    at: 0,
    notes: [
      { time: "9:38 AM", title: "Release checklist", lines: [["Test on two displays", true], ["Update the changelog", true], ["Record Overview for the site", false], ["Tag the release", false]].map(([text, done]) => ({ text, done } as { text: string; done: boolean })) },
      { time: "Yesterday", title: "Layout ideas", lines: [{ text: "Wider first column on the big display" }, { text: "Stack the reference windows" }, { text: "One workspace for each project" }] },
      { time: "Friday", title: "Groceries", lines: ["Coffee", "Lemons", "Rice"].map(text => ({ text, done: false })) },
    ],
  }),
  title: state => state.notes[state.at].title || "New Note",
  html(state) {
    const note = state.notes[state.at];
    const last = note.lines.length - 1;
    return `<span class="split">
  <span class="side">${lights()}${state.notes.map(({ title, time, lines }, i) =>
    press(`note:${i}`, `<b>${escape(title) || "New Note"}</b><small>${time}　${escape(lines[0]?.text ?? "No additional text")}</small>`, i === state.at ? "row on" : "row")).join("")}</span>
  <span class="main">
    <span class="bar">${lights("lone")}${press("new", icon(icons.compose), "glass end")}</span>
    <span class="note" data-do="write"><strong>${escape(note.title)}${last < 0 ? caret : ""}</strong>${note.lines.map(({ text, done }, i) => {
      const words = escape(text) + (i === last ? caret : "");
      return done === undefined ? `<span>${words}</span>` : press(`check:${i}`, words, done ? "task done" : "task");
    }).join("")}</span>
  </span>
</span>`;
  },
  act(state, name, value) {
    const note = state.notes[state.at];
    if (name === "note") state.at = Number(value);
    else if (name === "check") note.lines[Number(value)].done = !note.lines[Number(value)].done;
    else if (name === "new") {
      if (state.notes[0].title) state.notes.unshift({ time: "9:41 AM", title: "", lines: [] });
      state.notes.length = Math.min(state.notes.length, 5);
      state.at = 0;
    }
  },
  sample: state => state.notes[state.at].title ? "" : "Try Scrolling at work",
  type(state, key) {
    const note = state.notes[state.at], line = note.lines.at(-1);
    if (key === "Enter") {
      if (note.lines.length < 8) note.lines.push({ text: "", done: line?.done === undefined ? undefined : false });
    } else if (key === "Backspace") {
      if (!line) note.title = note.title.slice(0, -1);
      else if (line.text) line.text = line.text.slice(0, -1);
      else note.lines.pop();
    } else if (key.length !== 1) return false;
    else if (line) line.text += key;
    else note.title += key;
    return true;
  },
};

const face = (name: string) => `<i class="face">${name.split(" ").map(word => word[0]).join("")}</i>`;
const mail: App<{ letters: { from: string; time: string; subject: string; body: string[] }[]; at: number }> = {
  state: () => ({
    at: 0,
    letters: [
      { from: "Nina Park", time: "9:32 AM", subject: "Friday’s build", body: ["Hi Alex,", "I’ve had it running since yesterday and the new scrolling row is great.", "Can I give my mail workspace a different layout from the rest?", "Nina"] },
      { from: "Sam Ortiz", time: "8:47 AM", subject: "Lunch on Thursday?", body: ["The place on Franklin finally has a table at noon.", "Want to walk over together?", "Sam"] },
      { from: "Leo Marsh", time: "Yesterday", subject: "Photos from the coast", body: ["Here are the ones from Sunday.", "The last morning was the best of them.", "Leo"] },
    ],
  }),
  title: () => "Inbox",
  html(state) {
    const letter = state.letters[state.at];
    return `<span class="split">
  <span class="side"><span class="head">${lights()}<b>Inbox</b></span>${state.letters.map(({ from, time, subject, body }, i) =>
    press(`letter:${i}`, `<b>${from}<small>${time}</small></b><span>${subject}</span><small>${body[0].length > 12 ? body[0] : body[1]}</small>`, i === state.at ? "row on" : "row")).join("")}</span>
  <span class="main">
    <span class="bar">${lights("lone")}<span class="glass end ${letter ? "" : "off"}">${press("file", icon(icons.archive))}${press("file", icon(icons.trash))}</span></span>
    ${letter ? `<span class="letter"><span class="from">${face(letter.from)}<span><b>${letter.from}</b><small>To: Alex</small></span><small>${letter.time}</small></span>
      <strong>${letter.subject}</strong>${letter.body.map(line => `<span>${line}</span>`).join("")}</span>` : `<span class="none">No Message Selected</span>`}
  </span>
</span>`;
  },
  act(state, name, value) {
    if (name === "letter") state.at = Number(value);
    else if (name === "file") {
      state.letters.splice(state.at, 1);
      state.at = Math.max(0, Math.min(state.at, state.letters.length - 1));
    }
  },
};

const answers = ["That was quick", "It works!", "OK, I’m keeping this one", "Talk later"];
const messages: App<{ chats: { name: string; log: [string, string][] }[]; at: number; line: string; sent: number; busy: number }> = {
  state: () => ({
    at: 0, line: "", sent: 0, busy: -1,
    chats: [
      { name: "Nina Park", log: [["in", "Did you see my email?"], ["out", "Just did. Yes, every workspace can have its own layout"], ["in", "Trying it now"]] },
      { name: "Sam Ortiz", log: [["in", "Thursday at noon?"], ["out", "See you there"]] },
      { name: "Leo Marsh", log: [["out", "Great photos"], ["in", "Thanks!"]] },
    ],
  }),
  title: state => state.chats[state.at].name,
  html(state) {
    const { name, log } = state.chats[state.at];
    return `<span class="split">
  <span class="side">${lights()}${state.chats.map((chat, i) => press(`chat:${i}`, `${face(chat.name)}<span><b>${chat.name}</b><small>${escape(chat.log.at(-1)![1])}</small></span>`, i === state.at ? "row chat on" : "row chat")).join("")}</span>
  <span class="main">
    <span class="bar">${lights("lone")}<span class="who">${face(name)}${name}</span></span>
    <span class="chat-log"><small>Today 9:36 AM</small>${log.map(([side, text]) => `<span class="${side}">${escape(text)}</span>`).join("")}${state.busy === state.at ? `<span class="in dots"><i></i><i></i><i></i></span>` : ""}</span>
    ${press("write", `${state.line ? escape(state.line) + caret : `${caret}<span class="hint">iMessage</span>`}`, "field")}
  </span>
</span>`;
  },
  act(state, name, value) {
    if (name === "chat") {
      state.at = Number(value);
      state.line = "";
    }
  },
  sample: () => "On my way\n",
  type(state, key, env) {
    if (key === "Backspace") state.line = state.line.slice(0, -1);
    else if (key === "Enter") {
      if (!state.line.trim()) return true;
      const at = state.at, { log } = state.chats[at];
      log.push(["out", state.line.trim()]);
      state.line = "";
      env.later(700, () => { state.busy = at; });
      env.later(2100, () => {
        state.busy = -1;
        log.push(["in", answers[state.sent++ % answers.length]]);
        while (log.length > 9) log.shift();
      });
    } else if (key.length === 1) state.line += key;
    else return false;
    return true;
  },
};

const albums = [
  { title: "Suite bergamasque", by: "Claude Debussy", year: 1905, art: "album", tracks: [["Prélude", 266], ["Menuet", 262], ["Clair de lune", 304], ["Passepied", 228]] },
  { title: "Gymnopédies", by: "Erik Satie", year: 1888, art: "album-mountain", tracks: [["No. 1", 185], ["No. 2", 168], ["No. 3", 150]] },
  { title: "Nocturnes, Op. 9", by: "Frédéric Chopin", year: 1832, art: "album-lake", tracks: [["No. 1", 338], ["No. 2", 270], ["No. 3", 402]] },
] as { title: string; by: string; year: number; art: string; tracks: [string, number][] }[];
const art = (name: string) => `<img src="${base}/desktop/${name}.webp" alt="" draggable="false">`;
export const length = ({ from, track }: { from: number; track: number }) => albums[from].tracks[track][1];
const music: App<{ album: number; from: number; track: number; playing: boolean; at: number }> = {
  state: () => ({ album: 0, from: 0, track: 2, playing: false, at: 116 }),
  title: state => albums[state.album].title,
  html(state) {
    const { title, by, year, art: cover, tracks } = albums[state.album];
    const now = albums[state.from];
    return `<span class="split">
  <span class="side">${lights()}<small>Recently Added</small>${albums.map((album, i) => press(`album:${i}`, `${art(album.art)}<span>${album.title}</span>`, i === state.album ? "link on" : "link")).join("")}</span>
  <span class="main">
    <span class="bar">${lights("lone")}</span>
    <span class="album">${art(cover)}<span><strong>${title}</strong><em>${by}</em><small>Classical · ${year}</small></span></span>
    <span class="tracks">${tracks.map(([name, seconds], i) => {
      const on = state.from === state.album && state.track === i;
      return press(`track:${i}`, `<small>${on && state.playing ? `<i class="beat"><i></i><i></i><i></i></i>` : i + 1}</small>${name}<small>${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}</small>`, on ? "on" : "");
    }).join("")}</span>
    <span class="player">${press("skip:-1", `<svg viewBox="0 0 24 24"><path d="M21 5v14l-9-7zM12 5v14l-9-7z"/></svg>`)}${press("play", `<svg viewBox="0 0 24 24"><path d="${state.playing ? "M7 4h4v16H7zM14 4h4v16h-4z" : "M7 4l13 8-13 8z"}"/></svg>`)}${press("skip:1", `<svg viewBox="0 0 24 24"><path d="M3 5v14l9-7zM12 5v14l9-7z"/></svg>`)}${art(now.art)}<span><b>${now.tracks[state.track][0]}</b>${press("seek", `<i style="--at:${state.at / length(state)}"></i>`, "seek")}</span></span>
  </span>
</span>`;
  },
  act(state, name, value) {
    if (name === "album") state.album = Number(value);
    else if (name === "track") {
      const same = state.from === state.album && state.track === Number(value);
      if (!same) Object.assign(state, { from: state.album, track: Number(value), at: 0 });
      state.playing = !same || !state.playing;
    } else if (name === "play") state.playing = !state.playing;
    else if (name === "skip") {
      const { tracks } = albums[state.from];
      state.track = (state.track + Number(value) + tracks.length) % tracks.length;
      state.at = 0;
    } else if (name === "seek") state.at = Number(value) * length(state);
  },
};

export const apps: Record<string, App> = { Zed: zed, Terminal: terminal, Safari: safari, Notes: notes, Mail: mail, Messages: messages, Music: music };
