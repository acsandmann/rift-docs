type Properties = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track(name: string, data: Properties): Promise<unknown> };
  }
}

const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const route = (path: string) => path.replace(/^\/latest(?=\/|$)/, "") || "/";
const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
const page = canonical ? route(new URL(canonical.href).pathname) : "/unknown/";
const area = page.split("/")[1] || "home";
const enabled = () => window.umami && navigator.doNotTrack !== "1";
const key = "rift:journey:" + base;
const steps = ["demo", "layout", "workspace", "move", "stackline", "rules", "saved", "search", "install", "service", "config"] as const;
type Step = typeof steps[number];
const milestones: Record<string, Step> = {
  demo_start: "demo", layout_select: "layout", demo_workspace_switch: "workspace",
  demo_window_move: "move", search_result_click: "search", install_copy: "install",
  service_copy: "service", config_copy: "config",
  stackline_action: "stackline", rule_preview: "rules", rule_action: "rules", saved_layout: "saved",
};
let progress = new Set<Step>();
let updated = 0;
let entry = area;
let cta = "none";

// Only coarse milestones survive navigation. Never store a visitor ID or search text.
function journey(name: string, properties: Properties) {
  const now = Date.now();
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || "null");
    if (saved?.updated > updated && Array.isArray(saved.steps)) {
      progress = new Set(steps.filter(step => saved.steps.includes(step)));
      updated = saved.updated;
      entry = saved.entry;
      cta = saved.cta ?? "none";
    }
  } catch { /* Storage may be disabled. */ }
  if (now - updated > 30 * 60_000) {
    progress.clear();
    entry = area;
    cta = "none";
  }
  if (name === "homepage_cta") cta = String(properties.placement);
  const data = {
    entry, cta, demo: !progress.has("demo") ? "none" : progress.has("move") ? "moved"
      : progress.has("workspace") ? "switched" : progress.has("layout") ? "layout" : "started",
    ...(progress.has("stackline") && { tried_stackline: true }),
    ...(progress.has("rules") && { tried_rules: true }),
    ...(progress.has("saved") && { tried_saved_layouts: true }),
    via_search: progress.has("search"), copied_install: progress.has("install"),
    copied_service: progress.has("service"), copied_config: progress.has("config"),
  };
  if (milestones[name]) progress.add(milestones[name]);
  updated = now;
  try {
    sessionStorage.setItem(key, JSON.stringify({ entry, cta, updated, steps: [...progress] }));
  } catch { /* Keep page-local context. */ }
  return data;
}

export async function track(name: string, data: Properties) {
  if (!enabled()) return;
  try {
    await window.umami?.track(name, { page, area, ...journey(name, data), ...data });
  } catch {
    // Analytics must never interrupt copying or navigation.
  }
}

function placement(link: Element) {
  if (link.closest("header, .apple-social-link")) return "header";
  if (link.closest("footer, .apple-site-footer")) return "footer";
  if (link.closest(".apple-breadcrumbs")) return "breadcrumb";
  if (link.closest(".right-sidebar, .right-sidebar-container, mobile-starlight-toc")) return "contents";
  if (link.closest(".sidebar")) return "sidebar";
  if (link.closest(".pagination-links, .apple-footer")) return "pagination";
  return "content";
}

function trackLink(event: MouseEvent) {
  if (event.type === "auxclick" && event.button !== 1) return;
  const link = event.target instanceof Element && event.target.closest("a");
  if (!link || !/^https?:$/.test(link.protocol)) return;

  const destinationPath = route(link.pathname);
  const section = destinationPath === page && link.hash && document.getElementById(link.hash.slice(1))?.id;
  if (link.closest("#starlight__search")) {
    searchClicked = true;
    const results = [...document.querySelectorAll("#starlight__search .pagefind-ui__result")];
    const result = link.closest(".pagefind-ui__result");
    void track("search_result_click", { destination: destinationPath, rank: result ? results.indexOf(result) + 1 : 0, topic: searchTopic(), ...searchStats() });
  } else if (link.dataset.cta) {
    void track("homepage_cta", { placement: link.dataset.cta, destination: destinationPath, ...(section && { section }) });
  } else if (link.origin === location.origin) {
    if (destinationPath !== page || section) {
      void track("docs_navigation", {
        destination: destinationPath, placement: placement(link),
        kind: destinationPath === page ? "section" : "page",
        ...(section && { section }),
      });
    }
  } else {
    const destinations: Record<string, string> = {
      "github.com/acsandmann": "author",
      "github.com/acsandmann/rift": "github",
      "github.com/acsandmann/rift/issues": "issues",
      "github.com/acsandmann/rift/releases": "releases",
      "github.com/acsandmann/homebrew-tap/blob/main/Formula/rift.rb": "homebrew_formula",
      "github.com/sponsors/acsandmann": "sponsor",
      "matrix.to": "matrix",
    };
    const key = link.hostname + link.pathname.replace(/\/$/, "");
    const destination = destinations[key] ?? link.hostname;
    const support = page === "/guides/troubleshooting/" && placement(link) === "content"
      && (destination === "issues" || destination === "matrix");
    void track("outbound_click", { destination, placement: placement(link), ...(support && { purpose: "support" }) });
  }
}

function observeCopies() {
  // Expressive Code adds .feedback to the live region only after a successful copy.
  const observer = new MutationObserver((records) => {
    for (const { target, addedNodes } of records) {
      if (!(target instanceof Element) || !Array.from(addedNodes).some(
        (node) => node instanceof Element && node.matches(".feedback")
      )) continue;
      const block = target.closest(".expressive-code");
      const code = block?.querySelector<HTMLButtonElement>("button[data-code]")?.dataset.code;
      if (!block || !code) continue;
      const source = page.replace(/^\/|\/$/g, "") || "homepage";
      const heading = Array.from(document.querySelectorAll(".sl-markdown-content :is(h2,h3,h4)[id]"))
        .reverse().find(h => h.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING);
      const context = { source, heading: heading?.id ?? "overview" };
      if (code === "brew install acsandmann/tap/rift") {
        void track("install_copy", { method: "homebrew", ...context });
      } else if (code.startsWith("tar -xzf rift-universal-macos-")) {
        void track("install_copy", { method: "archive", ...context });
      } else if (code.startsWith("rift service install")) {
        void track("service_copy", context);
      } else if (block.querySelector('pre[data-language="toml"]')) {
        const examples = document.querySelectorAll('.expressive-code pre[data-language="toml"]');
        const index = Array.from(examples).indexOf(block.querySelector("pre")!) + 1;
        void track("config_copy", { section: source, example: heading?.id ?? "overview", index });
      } else if (code) {
        void track("example_copy", context);
      }
    }
  });
  document.querySelectorAll(".expressive-code .copy [aria-live]").forEach((region) => {
    observer.observe(region, { childList: true });
  });
}

const searchInput = () => document.querySelector<HTMLInputElement>("#starlight__search input")?.value.trim() ?? "";
const topics = {
  install: /install|brew|permission|accessibility|service/,
  workspaces: /workspace|space|monitor|display/,
  controls: /keyboard|shortcut|keybind|hotkey|gesture/,
  layouts: /layout|bsp|float|stack|scroll|tiling/,
  configuration: /config|toml|rule|border|gap/,
  diagnostics: /troubleshoot|error|debug|crash|log/,
};
function searchTopic() {
  const query = searchInput().toLowerCase();
  return Object.entries(topics).find(([, pattern]) => pattern.test(query))?.[0] ?? "other";
}
let searchClicked = false;
let revisions = 0;
const searchStats = () => ({ query_length: searchInput().length, refined: revisions > 0 });

function observeSearch() {
  const search = document.querySelector("#starlight__search");
  if (!search) return;
  let reported = false;
  let timer: number;
  let lastResults: Properties | undefined;
  search.closest("dialog")?.addEventListener("close", () => {
    clearTimeout(timer);
    if (!searchClicked && lastResults) void track("search_dismiss", lastResults);
    lastResults = undefined;
    searchClicked = reported = false;
    revisions = 0;
  });
  search.addEventListener("input", () => {
    if (reported) revisions++;
    if (!searchInput()) revisions = 0;
    reported = false;
    clearTimeout(timer);
  });
  // Wait for Pagefind to finish rendering and the reader to pause typing.
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      const input = searchInput();
      const message = search.querySelector(".pagefind-ui__message")?.textContent;
      if (reported || !input || !search.closest("dialog[open]")) return;
      const shown = search.querySelectorAll(".pagefind-ui__result").length;
      if (shown || message?.startsWith("No results for ")) {
        reported = true;
        lastResults = { topic: searchTopic(), shown, ...searchStats() };
        void track(shown ? "search_results" : "search_no_results", lastResults);
      }
    }, 600);
  }).observe(search, { childList: true, subtree: true, characterData: true });
}

// Count a showcase once, after a continuous look rather than a scroll past it.
function observeShowcases(desktop: Element) {
  const waiting = new Map<Element, number>();
  const pending = new Set([desktop, ...document.querySelectorAll("[data-showcase]")]);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const target = entry.target;
      if (entry.intersectionRatio < 0.25) {
        clearTimeout(waiting.get(target));
        waiting.delete(target);
      } else if (!document.hidden && !waiting.has(target)) {
        waiting.set(target, window.setTimeout(() => {
          observer.unobserve(target);
          pending.delete(target);
          waiting.delete(target);
          if (target === desktop) void track("demo_visible", {});
          else void track("showcase_visible", { feature: target.getAttribute("data-showcase")! });
        }, 750));
      }
    }
  }, { threshold: 0.25 });
  pending.forEach(target => observer.observe(target));
  document.addEventListener("visibilitychange", () => {
    waiting.forEach(timer => clearTimeout(timer));
    waiting.clear();
    observer.disconnect();
    if (!document.hidden) pending.forEach(target => observer.observe(target));
  });
}

function observeReading() {
  const article = document.querySelector(".sl-markdown-content");
  const desktop = document.querySelector("rift-desktop .desktop");
  if ((!article && !desktop) || !("IntersectionObserver" in window)) return;
  if (desktop) return observeShowcases(desktop);
  const last = article?.lastElementChild;
  const pending = new Set<Element>();
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || document.hidden) continue;
      observer.unobserve(target);
      pending.delete(target);
      if (target === last) void track("docs_end_visible", { elapsed_s: Math.round(performance.now()/1000) });
      else void track("setup_step_visible", { step: target.id });
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) pending.forEach(target => {
      observer.unobserve(target);
      observer.observe(target);
    });
  });

  if (last) pending.add(last);
  if (area === "quick-start" || area === "installation") {
    article?.querySelectorAll("h2[id]").forEach(h => pending.add(h));
  }
  pending.forEach(target => observer.observe(target));
}

export function initAnalytics() {
  if (!enabled()) {
    if (document.readyState !== "complete") window.addEventListener("load", initAnalytics, { once: true });
    return;
  }
  void track("page_entry", { origin: !document.referrer ? "direct" :
    new URL(document.referrer).origin === location.origin ? "internal" : "external" });
  observeReading();
  document.addEventListener("click", trackLink, true);
  document.addEventListener("auxclick", trackLink, true);
  observeSearch();
  observeCopies();

  const feedback = document.querySelector<HTMLElement>(".docs-feedback");
  if (!feedback) return;
  feedback.hidden = false;
  const status = feedback.querySelector("span")!;
  const reasons = feedback.querySelector<HTMLElement>(".reasons")!;
  feedback.addEventListener("click", event => {
    const button = event.target;
    if (!(button instanceof HTMLButtonElement)) return;
    if (reasons.contains(button)) {
      void track("docs_feedback_reason", { reason: button.value });
      reasons.hidden = true;
    } else {
      void track("docs_feedback", { helpful: button.value === "yes" });
      feedback.querySelectorAll(":scope > button").forEach(option => option.remove());
      if (button.value === "no") {
        status.textContent = "What could we improve? (Optional)";
        reasons.hidden = false;
        reasons.querySelector("button")?.focus({ preventScroll: true });
        return;
      }
    }
    status.textContent = "Thanks for your feedback!";
  });
}
