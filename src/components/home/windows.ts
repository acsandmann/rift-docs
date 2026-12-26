// The apps in the demo's windows. Each one keeps its own state and draws itself from it, so the
// server render and every later change share one description. `apps.ts` connects them to the page.
import { caret, escape, icon, icons, lights, photo as art, press, type App, type Env } from "./draw";
import { calendar, photos, preview, weather } from "./viewers";
import { home, pages, site } from "./sites";
import { source } from "./source";
export type { App, Env };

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
  state: (file = "scrolling.rs") => ({ file, open: [file, file === "bsp.rs" ? "floating.rs" : "bsp.rs"], closed: [], line: file === "scrolling.rs" ? 21 : 8 }),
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

// Ghostty, with the commands Rift's own examples use and enough of a shell to look around.
const names = "rift-cli query windows | jq -r '.[].app_name'";
const suggestions = [
  "rift-cli execute workspace set-layout bsp",
  names,
  "rift-cli execute workspace set-layout master_stack",
  "rift-cli execute workspace set-layout scrolling",
  "rift-cli execute workspace set-layout traditional",
];
const changed = (file: string, lines: number, added: number, removed: number) =>
  ` ${file.padEnd(17)} | ${String(lines).padStart(3)} <b>${"+".repeat(added)}</b><s>${"-".repeat(removed)}</s>`;
const sessions: Record<string, { at: string; log: [string, string][] }> = {
  build: { at: "~/Projects/rift", log: [["cargo build --release", "<b>   Compiling</b> slotmap v1.1.1\n<b>   Compiling</b> tokio v1.49.0\n<b>   Compiling</b> objc2-app-kit v0.3.2\n<b>   Compiling</b> clap v4.5.58\n<b>   Compiling</b> rift-wm v0.9.4\n<b>    Finished</b> `release` profile [optimized] in 41.27s"]] },
  log: { at: "~/Projects/rift", log: [
    ["git log --oneline -6", [
      ["9700fff3", "refactor(sys): simplify platform utilities"], ["bd7c234b", "refactor(sys): clean up core FFI"],
      ["c596e5eb", "chore: purge redundant tests"], ["6588e17a", "perf: ci"],
      ["838d6bb1", "feat!: close the whole window"], ["f743c394", "feat: emit displays_changed"],
    ].map(([hash, subject]) => `<q>${hash}</q> ${subject}`).join("\n")],
    ["git status -sb", "## <b>main</b>...<s>origin/main</s>"],
  ] },
  diff: { at: "~/Projects/rift", log: [
    ["cd src/sys && git show --stat", [
      changed("axuielement.rs", 75, 1, 4), changed("carbon.rs", 136, 1, 6), changed("mach.rs", 637, 4, 20),
      changed("skylight.rs", 63, 1, 3), changed("timer.rs", 132, 1, 6), changed("window_notify.rs", 121, 1, 5),
      changed("window_server.rs", 179, 2, 7),
    ].join("\n") + "\n 8 files changed, <b>189 insertions(+)</b>, <s>1156 deletions(-)</s>"],
  ] },
  config: { at: "~/.config/rift", log: [
    ["cat config.toml", [
      "<q>[settings.layout]</q>", 'mode = <b>"stack"</b>', "", "<q>[settings.layout.gaps.inner]</q>", "horizontal = <s>8</s>", "vertical = <s>8</s>", "",
      "<q>[settings.ui.stack_line]</q>", "enabled = <s>true</s>", 'horiz_placement = <b>"top"</b>', "thickness = <s>28.0</s>", "",
      "<q>[keys]</q>", '"Alt + H" = { <u>move_focus</u> = <b>"left"</b> }', '"Alt + L" = { <u>move_focus</u> = <b>"right"</b> }',
    ].join("\n")],
  ] },
};
const ghostty: App<{ at: string; log: [string, string][]; line: string; next: number; hosted: boolean; train?: number; past: string[]; back: number }> = {
  state: (session = "build") => ({ at: sessions[session].at, log: sessions[session].log.map(([command, output]) => [command, output]), line: "", next: 0, hosted: false, past: sessions[session].log.map(([command]) => command), back: 0 }),
  title: state => state.at,
  html(state) {
    const prompt = `<em>${state.at.split("/").at(-1)}</em>${state.at.includes("Projects") ? " <i>main</i>" : ""} ❯ `;
    return `<span class="bar">${lights()}<b class="mid">${state.at}</b></span>
<span class="shell" data-do="prompt">${state.log.map(([command, output]) => `<span>${prompt}${escape(command)}${output && "\n" + output}</span>`).join("")}${state.train ? `<span class="train" style="animation-delay:${Math.round(state.train - performance.now())}ms">${escape(train)}</span>` : ""}<span class="line">${prompt}${escape(state.line)}${caret}${press("run", escape(suggest(state).slice(state.line.length)), "ghost")}</span></span>`;
  },
  sample: () => "",
  act(state, name, _, env) {
    if (name !== "run" || state.train) return;
    state.line = suggest(state);
    enter(state, env);
  },
  type(state, key, env) {
    // The real one ignores Control-C, too.
    if (state.train) return true;
    if (key === "Enter") enter(state, env);
    else if (key === "Backspace") state.line = state.line.slice(0, -1);
    else if (key === "ArrowUp" || key === "ArrowDown") {
      state.back = Math.max(0, Math.min(state.past.length, state.back + (key === "ArrowUp" ? 1 : -1)));
      state.line = state.back ? state.past.at(-state.back)! : "";
    } else if (key === "ArrowRight" || key === "Tab") state.line = suggest(state) || state.line;
    else if (key.length === 1) state.line += key;
    else return false;
    return true;
  },
};
type Shell = ReturnType<typeof ghostty.state>;

// Commands nobody is told about.
const secrets: Record<string, string> = {
  whoami: "alex",
  date: "Mon Jun 16 09:41:00 PDT 2025",
  uptime: " 9:41  up 31 days, 4:15, 1 user, load averages: 1.62 1.80 2.02",
  "make me a sandwich": "What? Make it yourself.",
  "sudo make me a sandwich": "Okay.",
  "rm -rf /": 'rm: "/" may not be removed',
  "cat README.md": "# rift\nrift is a tiling window manager for macOS that focuses on\nperformance and usability.",
  "brew install acsandmann/tap/rift": "Warning: acsandmann/tap/rift 0.9.4 is already installed\nand up-to-date.",
};
const train = String.raw`      ====        ________                ___________
  _D _|  |_______/        \__I_I_____===__|_________|
   |(_)---  |   H\________/ |   |        =|___ ___|
   /     |  |   H  |  |     |   |         ||_| |_||
  |      |  |   H  |__--------------------| [___] |
  | ________|___H__/__|_____/[][]~\_______|       |
  |/ |   |-----------I_____I [][] []  D   |=======|
__/ =| o |=-~~\  /~~\  /~~\  /~~\ ____Y___________|
 |/-=|___|=    ||    ||    ||    |_____/~\___/
  \_/      \O=====O=====O=====O_/      \_/`;
function cow(text: string) {
  const words = text.replace(/^["']|["']$/g, "").slice(0, 34), edge = "-".repeat(words.length + 2);
  return ` ${edge.replace(/-/g, "_")}\n< ${words} >\n ${edge}${String.raw`
        \   ^__^
         \  (oo)\_______
            (__)\       )\/\
                ||----w |
                ||     ||`}`;
}
// Three tiles beside the facts, in place of a logo.
const about = (windows: number) => [
  ["┌───────┐┌───────┐", "<em>alex</em>@<em>macbook</em>"], ["│       ││       │", "<q>OS</q>: macOS Sonoma"],
  ["│       │└───────┘", "<q>WM</q>: Rift"], ["│       │┌───────┐", `<q>Windows</q>: ${windows}`],
  ["│       ││       │", "<q>Terminal</q>: Ghostty"], ["└───────┘└───────┘", "<q>Theme</q>: Everforest"],
].map(([art, fact]) => `<b>${art}</b>  ${fact}`).join("\n");
function suggest({ line, next, hosted }: Shell) {
  const list = hosted ? suggestions : [names];
  return line ? [...list, "rift-cli execute workspace next", "rift-cli execute workspace prev", "clear", "help"].find(command => command.startsWith(line)) ?? "" : list[next % list.length];
}
function enter(state: Shell, env: Env) {
  const command = state.line.trim();
  state.line = "";
  state.back = 0;
  if (command && state.past.at(-1) !== command) state.past.push(command);
  if (command === "exit") return env.later(120, env.close);
  if (command === "clear") {
    state.log = [];
    return;
  }
  state.log.push([command, ""]);
  if (state.log.length > 7) state.log.shift();
  if (suggestions[state.next % suggestions.length] === command || !state.hosted) state.next++;
  const entry = state.log.at(-1)!;
  const reply = (text: string) => { entry[1] = escape(text); };
  const known = command.match(/^(sl|(?:fast|neo)fetch|cowsay|say|nvim|vim?|nano|emacs|sudo)\b/)?.[1] ?? (Object.hasOwn(secrets, command) && command.split(" ")[0]);
  if (known) env.found(`shell_${known}`);
  const execute = command.match(/^rift-cli execute workspace (set-layout|next|prev|switch)(?: (\S+))?$/);
  if (!command) return;
  if (command === "help") reply("Try rift-cli execute workspace set-layout bsp\n    rift-cli execute workspace next\n    rift-cli query windows");
  else if (command === "ls") reply(state.at.includes("Projects") ? "Cargo.toml  README.md  crates  src" : "config.toml");
  else if (command === "pwd") reply(state.at);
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
  else if (command === "sl") {
    // What you get for mistyping ls.
    state.train = performance.now();
    env.later(5200, () => { state.train = undefined; });
  } else if (Object.hasOwn(secrets, command)) reply(secrets[command]);
  else if (/^(fast|neo)fetch$/.test(command)) entry[1] = about(env.windows().length);
  else if (/^cowsay\b/.test(command)) reply(cow(command.slice(7).trim() || "Moo."));
  else if (command.startsWith("say ")) {
    if (typeof speechSynthesis !== "undefined") {
      speechSynthesis.cancel();
      speechSynthesis.speak(new SpeechSynthesisUtterance(command.slice(4, 160).replace(/^["']|["']$/g, "")));
    }
  } else if (command.startsWith("open -a ")) {
    const app = command.slice(8).replace(/^["']|["']$|\.app$/g, "");
    env.later(120, () => { if (!env.open(app)) reply(`Unable to find application named '${app}'`); });
  } else if (/^(vim?|nvim|nano|emacs)\b/.test(command) && env.windows().includes("Zed")) reply("Zed is right there.");
  else if (command.startsWith("sudo ")) reply("alex is not in the sudoers file.\nThis incident will be reported.");
  else if (command.startsWith("echo ")) reply(command.slice(5));
  else reply(`zsh: command not found: ${command.split(" ")[0]}`);
}

const safari: App<{ history: string[]; at: number }> = {
  state: (page = "scrolling") => ({ history: [page], at: 0 }),
  title: state => pages[state.history[state.at]].title,
  html(state) {
    const now = state.history[state.at];
    return `<span class="bar">${lights()}
  <span class="glass">${press("back", icon(icons.back), state.at ? "" : "off")}${press("forward", icon(icons.forward), state.at < state.history.length - 1 ? "" : "off")}</span>
  <span class="glass address">${home[pages[now].site]}</span>
</span>
<span class="split page ${pages[now].site}">${site(now)}</span>`;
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
  // Lines starting with a box are tasks, done if it is ticked.
  state: (at = "0") => ({
    at: Number(at),
    notes: ([
      ["9:38 AM", "Release checklist", "☑Test on two displays", "☑Update the changelog", "☐Record Overview for the site", "☐Tag the release"],
      ["Yesterday", "Analytical Engine", "Note A compares it to the Jacquard loom", "Note G has the table for the Bernoulli numbers", "Find the 1843 printing", "Compare with Menabrea’s French original"],
      ["Friday", "Dumplings", "☑Napa cabbage", "☑Ginger", "☐Chives", "☐Wrappers, two packs", "☐Black vinegar"],
      ["June 9", "Layout ideas", "Wider first column on the big display", "Stack the reference windows", "One workspace for each project"],
    ] as string[][]).map(([time, title, ...lines]) => ({
      time, title, lines: lines.map(line => /^[☑☐]/.test(line) ? { text: line.slice(1), done: line[0] === "☑" } : { text: line }),
    })),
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

const face = (name: string) => `<i class="face" style="--hue:${[...name].reduce((sum, letter) => sum + letter.charCodeAt(0) * 7, 0) % 360}">${name.split(" ").map(word => word[0]).join("").slice(0, 2)}</i>`;
const mail: App<{ letters: { from: string; time: string; subject: string; body: string[] }[]; at: number }> = {
  state: (at = "0") => ({
    at: Number(at),
    letters: [
      { from: "Nina Park", time: "9:32 AM", subject: "Friday’s build", body: ["Hi Alex,", "I’ve had it running since yesterday and the new scrolling row is great.", "Can I give my mail workspace a different layout from the rest?", "Nina"] },
      { from: "Franklin Library", time: "8:47 AM", subject: "Your hold is ready", body: ["Hello Alex,", "“Passages from the Life of a Philosopher” by Charles Babbage is waiting for you at the front desk.", "We’ll keep it there until Saturday, June 21."] },
      { from: "Leo Marsh", time: "Yesterday", subject: "Photos from the coast", body: ["Here are the ones from Sunday.", "The last morning was the best of them. I’ll bring prints on Thursday.", "Leo"] },
      { from: "Tomás Rivera", time: "Yesterday", subject: "Kitchen table", body: ["Hi Alex,", "The oak came in, so I can start this week. Do you still want the corners rounded?", "Tomás"] },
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
  state: (at = "0") => ({
    at: Number(at), line: "", sent: 0, busy: -1,
    chats: [
      { name: "Sam Ortiz", log: [["in", "The place on Franklin finally has a table"], ["in", "Thursday at noon?"], ["out", "See you there"]] },
      { name: "Priya Shah", log: [["in", "Lisbon is booked!"], ["out", "Amazing. What’s the weather like in July?"], ["in", "Hot, but there’s always a breeze by the river"], ["out", "I’ll look for somewhere near the water"]] },
      { name: "Mom", log: [["in", "Are you coming on Sunday?"], ["out", "Yes, I’ll bring the dumplings"], ["in", "❤️"]] },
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
      const said = state.line.trim();
      log.push(["out", said]);
      state.line = "";
      if (/congrat/i.test(said)) env.effect("confetti");
      else if (/happy new year/i.test(said)) env.effect("fireworks");
      else if (/happy birthday/i.test(said)) env.effect("balloons");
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
export const length = ({ from, track }: { from: number; track: number }) => albums[from].tracks[track][1];
const music: App<{ album: number; from: number; track: number; playing: boolean; at: number }> = {
  state: (album = "0") => {
    const from = Number(album);
    return { album: from, from, track: [2, 0, 1][from], playing: false, at: [116, 48, 171][from] };
  },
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
    <span class="player">${press("skip:-1", icon(icons.rewind))}${press("play", icon(state.playing ? icons.pause : icons.play))}${press("skip:1", icon(icons.skip))}${art(now.art)}<span><b>${now.tracks[state.track][0]}</b>${press("seek", `<i style="--at:${state.at / length(state)}"></i>`, "seek")}</span></span>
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

export const apps: Record<string, App> = {
  Zed: zed, Ghostty: ghostty, Safari: safari, Notes: notes, Mail: mail, Messages: messages, Music: music,
  Calendar: calendar, Photos: photos, Preview: preview, Weather: weather,
};
