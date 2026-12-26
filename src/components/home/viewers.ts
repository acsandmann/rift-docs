// Calendar, Photos, Preview and Weather, for the demo's windows. See `windows.ts`.
import { caret, escape, icon, icons, lights, photo, press, type App } from "./draw";

const sidebar = press("side", icon(icons.sidebar), "glass");
const sides = (side?: boolean) => side === undefined ? "" : side ? "open" : "shut";

// Days are counted from Monday, June 16, 2025, the date in the demo's menu bar.
const date = (day: number) => new Date(Date.UTC(2025, 5, 16 + day));
const says = (day: number, options: Intl.DateTimeFormatOptions) => date(day).toLocaleDateString("en-US", { timeZone: "UTC", ...options });
const [first, last] = [8, 18];
const clock = (hour: number) => `${Math.floor(hour) % 12 || 12}${hour % 1 ? ":30" : ""} ${hour < 12 ? "AM" : "PM"}`;
type Event = { day: number; at: number; hours: number; name: string; color: string };
export const calendar: App<{ view: string; day: number; events: Event[]; picked: number }> = {
  state: (view = "Week") => ({
    view, day: 0, picked: -1,
    events: ([
      [-9, 11, 2, "Farmers’ market", "green"], [-6, 14, 1, "Dentist", "orange"], [-4, 10, 1, "Planning", "blue"],
      [-1, 10, 3, "Hike with Leo", "green"], [0, 10, 1, "Planning", "blue"], [0, 13, 2, "Write release notes", "purple"],
      [1, 9, 1.5, "Design review", "blue"], [1, 15, 1, "Call Tomás", "orange"], [2, 11, 2, "Test displays", "purple"], [2, 16.5, 1, "Climbing", "green"],
      [3, 12, 1, "Lunch with Sam", "orange"], [3, 14, 1.5, "Office hours", "blue"], [4, 10, 1, "Release", "purple"], [4, 15, 2, "Pack", "green"],
      [5, 9, 2, "Pick up book", "orange"], [6, 11, 3, "Dumplings at Mom’s", "green"],
      [8, 10, 1, "Planning", "blue"], [10, 13, 1, "Haircut", "orange"], [11, 9.5, 1, "Design review", "blue"], [13, 16, 2, "Concert", "purple"],
    ] as [number, number, number, string, string][]).map(([day, at, hours, name, color]) => ({ day, at, hours, name, color })),
  }),
  title: state => says(state.day, { month: "long", year: "numeric" }),
  html(state) {
    const { view, day, events, picked } = state;
    const weekday = date(day).getUTCDay();
    const box = (event: Event, content: string) => {
      const i = events.indexOf(event);
      return press(`event:${i}`, content, `event ${event.color} ${i === picked ? "on" : ""}`);
    };
    const name = (event: Event) => {
      const cursor = events.indexOf(event) === picked ? caret : "";
      return event.name ? escape(event.name) + cursor : `${cursor}New Event`;
    };
    let body: string;
    if (view === "Month") {
      const start = day - date(day).getUTCDate() + 1, lead = date(start).getUTCDay();
      const days = Array.from({ length: Math.ceil((lead + new Date(Date.UTC(date(day).getUTCFullYear(), date(day).getUTCMonth() + 1, 0)).getUTCDate()) / 7) * 7 }, (_, i) => start - lead + i);
      body = `<span class="month"><span class="names">${days.slice(0, 7).map(n => `<small>${says(n, { weekday: "short" })}</small>`).join("")}</span>
        <span class="weeks">${days.map(n => press(`day:${n}`, `<em class="${n === 0 ? "today" : ""}">${date(n).getUTCDate()}</em>${events.filter(event => event.day === n).map(event => box(event, `<span>${name(event)}</span>`)).join("")}`,
          date(n).getUTCMonth() === date(day).getUTCMonth() ? "" : "dim")).join("")}</span></span>`;
    } else {
      const days = view === "Day" ? [day] : Array.from({ length: 7 }, (_, i) => day - weekday + i);
      const from = Math.min(4, weekday);
      const hours = Array.from({ length: last - first }, (_, i) => first + i);
      // A narrow window shows three days of the week, starting from the chosen one.
      body = `<span class="week"><span class="hours"><small></small>${hours.map(hour => `<small>${hour === first ? "" : clock(hour)}</small>`).join("")}</span>
        ${days.map((n, i) => `<span class="day ${days.length > 1 && (i < from || i > from + 2) ? "far" : ""}"><small class="${n === 0 ? "is-today" : ""}">${says(n, { weekday: "short" })} <em class="${n === 0 ? "today" : ""}">${date(n).getUTCDate()}</em></small>
          <span class="slots">${hours.map(hour => press(`new:${n},${hour}`, "")).join("")}${events.filter(event => event.day === n).map(event =>
            `<span class="held" style="--at:${event.at - first};--for:${event.hours}">${box(event, `<b>${name(event)}</b><small>${clock(event.at)}</small>`)}</span>`).join("")}</span></span>`).join("")}</span>`;
    }
    return `<span class="bar">${lights()}<span class="glass views">${["Day", "Week", "Month"].map(name => press(`view:${name}`, name, name === view ? "on" : "")).join("")}</span>
  <span class="glass end">${press("move:-1", icon(icons.back))}${press("today", "Today")}${press("move:1", icon(icons.forward))}</span></span>
<strong class="when">${view === "Day" ? says(day, { month: "long", day: "numeric" }) : says(day, { month: "long" })} <span>${date(day).getUTCFullYear()}</span></strong>${body}`;
  },
  act(state, name, value) {
    if (name !== "event") state.picked = -1;
    if (name === "view") state.view = value;
    else if (name === "event") state.picked = Number(value);
    else if (name === "today") state.day = 0;
    else if (name === "day") {
      state.day = Number(value);
      state.view = "Day";
    } else if (name === "move") {
      if (state.view === "Month") {
        const now = date(state.day);
        state.day = (Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + Number(value), 1) - date(0).getTime()) / 864e5;
      } else state.day += Number(value) * (state.view === "Day" ? 1 : 7);
    } else if (name === "new") {
      const [day, at] = value.split(",").map(Number);
      state.picked = state.events.push({ day, at, hours: 1, name: "", color: "blue" }) - 1;
    }
  },
  sample: () => "Coffee\n",
  type(state, key) {
    const event = state.events[state.picked];
    if (!event) return false;
    if (key === "Enter") state.picked = -1;
    else if (key === "Backspace") event.name = event.name.slice(0, -1);
    else if (key.length === 1) event.name += key;
    else return false;
    return true;
  },
};

const albums: Record<string, string[]> = {
  Library: ["road", "beach", "falls", "stars", "sunset", "path", "valley", "shore", "dusk", "bridge", "hills", "sea"],
  Favorites: ["valley", "shore"],
  Coast: ["beach", "sunset", "shore", "sea"],
  Mountains: ["valley", "stars", "hills", "dusk"],
  Forest: ["path", "falls", "bridge"],
};
export const photos: App<{ albums: typeof albums; album: string; open: string; side?: boolean }> = {
  // An album, then the photo that is open, then "wide" to start without the sidebar.
  state: (variant = "Library") => {
    const [album, open = "", wide] = variant.split("/");
    return { albums: { ...albums, Favorites: [...albums.Favorites] }, album, open, side: wide ? false : undefined };
  },
  title: state => state.album,
  html(state) {
    const { album, open } = state, list = state.albums[album];
    const place = (step: number) => list[(list.indexOf(open) + step + list.length) % list.length];
    return `<span class="split ${sides(state.side)}">
  <span class="side">${lights()}${Object.keys(albums).map((name, i) => `${i === 2 ? "<small>Albums</small>" : ""}${press(`album:${name}`, `${state.albums[name].length ? photo(`photos/${state.albums[name][0]}-small`) : "<i></i>"}<span>${name}</span>`, name === album ? "link on" : "link")}`).join("")}</span>
  <span class="main">
    <span class="bar">${lights("lone")}${sidebar}${open
      ? `<span class="glass end">${press(`love:${open}`, icon(state.albums.Favorites.includes(open) ? icons.loved : icons.heart), state.albums.Favorites.includes(open) ? "loved" : "")}${press("open:", icon(icons.grid))}</span>`
      : `<b>${album}</b><small>${list.length} ${list.length === 1 ? "Photo" : "Photos"}</small>`}</span>
    ${open ? `<span class="single">${photo(`photos/${open}`)}${list.length > 1 ? press(`open:${place(-1)}`, icon(icons.back), "turn") + press(`open:${place(1)}`, icon(icons.forward), "turn") : ""}</span>`
      : list.length ? `<span class="wall">${list.map(name => press(`open:${name}`, photo(`photos/${name}-small`))).join("")}</span>` : `<span class="none">No Photos</span>`}
  </span>
</span>`;
  },
  act(state, name, value) {
    if (name === "album") Object.assign(state, { album: value, open: "" });
    else if (name === "open") state.open = value;
    else if (name === "love") {
      const { Favorites } = state.albums, at = Favorites.indexOf(value);
      if (at < 0) Favorites.push(value);
      else {
        Favorites.splice(at, 1);
        if (state.album === "Favorites") state.open = "";
      }
    } else if (name === "side") state.side = value === "true";
  },
};

// A few pages of the 1843 paper on the Analytical Engine, and Ada Lovelace's notes to it.
const paper = [
  `<span class="cover"><small>Scientific Memoirs · 1843</small><strong>Sketch of the Analytical Engine</strong><em>invented by Charles Babbage, Esq.</em><span>By L. F. Menabrea, of Turin, Officer of the Military Engineers.</span><i>With notes upon the memoir by the translator</i></span>`,
  `<b>Note A</b><span>We may say most aptly, that the Analytical Engine <i>weaves algebraical patterns</i> just as the Jacquard-loom weaves flowers and leaves.</span><span>Again, it might act upon other things besides <i>number</i>, were objects found whose mutual fundamental relations could be expressed by those of the abstract science of operations.</span><span>Supposing, for instance, that the fundamental relations of pitched sounds in the science of harmony and of musical composition were susceptible of such expression and adaptations, the engine might compose elaborate and scientific pieces of music of any degree of complexity or extent.</span>`,
  `<b>Note G</b><span>It is desirable to guard against the possibility of exaggerated ideas that might arise as to the powers of the Analytical Engine.</span><span>The Analytical Engine has no pretensions whatever to <i>originate</i> anything. It can do whatever we <i>know how to order it</i> to perform. It can <i>follow</i> analysis; but it has no power of <i>anticipating</i> any analytical relations or truths.</span><span>Its province is to assist us in making <i>available</i> what we are already acquainted with.</span>`,
  `<b>Bernoulli numbers</b><span class="table">${[["", "", "Acted upon", "Result"], ["1", "×", "V₂ × V₃", "2n"], ["2", "−", "V₄ − V₁", "2n − 1"], ["3", "+", "V₅ + V₁", "2n + 1"], ["4", "÷", "V₄ ÷ V₅", "(2n − 1) / (2n + 1)"], ["5", "÷", "V₁₁ ÷ V₂", "½ (2n − 1) / (2n + 1)"], ["6", "−", "V₁₃ − V₁₁", "A₀"], ["7", "−", "V₃ − V₁", "n − 1"]].flat().map(cell => `<span>${cell}</span>`).join("")}</span><span>The first seven operations in the diagram for the computation of the numbers of Bernoulli.</span>`,
];
export const preview: App<{ page: number; zoom: number; side?: boolean }> = {
  state: (page = "0") => ({ page: Number(page), zoom: 0 }),
  title: () => "Analytical Engine.pdf",
  html: ({ page, zoom, side }) => `<span class="split ${sides(side)}">
  <span class="side">${lights()}${paper.map((text, i) => press(`page:${i}`, `<span class="sheet">${text}</span><small>${i + 1}</small>`, i === page ? "thumb on" : "thumb")).join("")}</span>
  <span class="main">
    <span class="bar">${lights("lone")}${sidebar}<span class="name"><b>Analytical Engine.pdf</b><small>Page ${page + 1} of ${paper.length}</small></span>
      <span class="glass end">${press("zoom:-1", icon(icons.minus), zoom > -1 ? "" : "off")}${press("zoom:1", icon(icons.plus), zoom < 2 ? "" : "off")}</span></span>
    <span class="desk" data-do="turn"><span class="sheet" style="--zoom:${1 + zoom * .22}">${paper[page]}</span></span>
  </span>
</span>`,
  act(state, name, value) {
    if (name === "page") state.page = Number(value);
    else if (name === "turn") state.page = (state.page + 1) % paper.length;
    else if (name === "zoom") state.zoom = Math.max(-1, Math.min(2, state.zoom + Number(value)));
    else if (name === "side") state.side = value === "true";
  },
};

const shape = (name: "sun" | "cloud" | "moon" | "rain", kind = "", at = "") => `<path class="${kind}" d="${icons[name]}"${at && ` transform="${at}"`}/>`;
const skies: Record<string, string> = {
  Sunny: shape("sun", "sun"),
  "Partly Cloudy": shape("sun", "sun", "translate(96 4) scale(.62)") + shape("cloud", "", "translate(0 42) scale(.84)"),
  Cloudy: shape("cloud"),
  Rain: shape("rain"),
  Clear: shape("moon"),
};
const sky = (name: string) => `<svg viewBox="0 0 256 256">${skies[name]}</svg>`;
const cities: { name: string; time: string; now: number; sky: string; days: [string, string, number, number][]; hours: [string, string, number][] }[] = [
  { name: "Lisbon", time: "5:41 PM", now: 81, sky: "Sunny",
    hours: [["Now", "Sunny", 81], ["6PM", "Sunny", 79], ["7PM", "Sunny", 77], ["8PM", "Partly Cloudy", 73], ["9PM", "Clear", 70], ["10PM", "Clear", 68], ["11PM", "Clear", 67]],
    days: [["Today", "Sunny", 63, 83], ["Tue", "Sunny", 64, 86], ["Wed", "Sunny", 66, 90], ["Thu", "Partly Cloudy", 64, 84], ["Fri", "Partly Cloudy", 62, 79], ["Sat", "Sunny", 62, 81], ["Sun", "Sunny", 63, 85], ["Mon", "Sunny", 65, 88]] },
  { name: "Kyoto", time: "1:41 AM", now: 72, sky: "Clear",
    hours: [["Now", "Clear", 72], ["2AM", "Clear", 71], ["3AM", "Cloudy", 71], ["4AM", "Cloudy", 70], ["5AM", "Cloudy", 70], ["6AM", "Partly Cloudy", 73], ["7AM", "Sunny", 77]],
    days: [["Today", "Partly Cloudy", 70, 91], ["Wed", "Sunny", 71, 93], ["Thu", "Sunny", 72, 94], ["Fri", "Cloudy", 72, 88], ["Sat", "Rain", 71, 82], ["Sun", "Rain", 70, 80], ["Mon", "Cloudy", 71, 84], ["Tue", "Sunny", 72, 90]] },
  { name: "Portland", time: "9:41 AM", now: 59, sky: "Rain",
    hours: [["Now", "Rain", 59], ["10AM", "Rain", 60], ["11AM", "Cloudy", 61], ["12PM", "Cloudy", 63], ["1PM", "Partly Cloudy", 65], ["2PM", "Partly Cloudy", 67], ["3PM", "Sunny", 68]],
    days: [["Today", "Rain", 53, 68], ["Tue", "Cloudy", 54, 70], ["Wed", "Partly Cloudy", 55, 75], ["Thu", "Sunny", 56, 80], ["Fri", "Rain", 54, 66], ["Sat", "Rain", 52, 63], ["Sun", "Cloudy", 52, 67], ["Mon", "Sunny", 54, 74]] },
];
// What falls or shines behind a city, once someone has chosen it. The places are the same on every draw.
const chance = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;
const air = (kind: string) => {
  const count = { Rain: 26, Clear: 34, Sunny: 1 }[kind] ?? 0;
  return `<span class="air">${Array.from({ length: count }, (_, i) => `<i style="--x:${(chance(i + 1) * 100).toFixed(1)};--y:${(chance(i + 71) * 100).toFixed(1)};--t:${chance(i + 31).toFixed(2)}"></i>`).join("")}</span>`;
};
export const weather: App<{ city: number; side?: boolean; live?: boolean }> = {
  state: (city = "0") => ({ city: Number(city) }),
  title: state => cities[state.city].name,
  html({ city, side, live }) {
    const { name, now, sky: kind, hours, days } = cities[city];
    const low = Math.min(...days.map(day => day[2])), span = Math.max(...days.map(day => day[3])) - low;
    return `<span class="split ${sides(side)} ${kind.toLowerCase()}">
  <span class="side">${lights()}${cities.map((place, i) => press(`city:${i}`, `<b>${place.name}<span>${place.now}°</span></b><small>${place.time}<span>${place.sky}</span></small>`, `city ${place.sky.toLowerCase()} ${i === city ? "on" : ""}`)).join("")}</span>
  <span class="main">${live ? air(kind) : ""}
    <span class="bar">${lights("lone")}${sidebar}</span>
    <span class="now"><b>${name}</b><strong>${now}°</strong><span>${kind}</span><small>H:${days[0][3]}°  L:${days[0][2]}°</small></span>
    <span class="panels"><span class="card hourly">${hours.map(([hour, kind, degrees]) => `<span><small>${hour}</small>${sky(kind)}<b>${degrees}°</b></span>`).join("")}</span>
    <span class="card daily">${days.map(([day, kind, from, to]) => `<span><b>${day}</b>${sky(kind)}<small>${from}°</small><i style="--from:${(from - low) / span};--to:${(to - low) / span}"></i><span>${to}°</span></span>`).join("")}</span></span>
  </span>
</span>`;
  },
  act(state, name, value) {
    if (name === "city") Object.assign(state, { city: Number(value), live: true });
    else if (name === "side") state.side = value === "true";
  },
};
