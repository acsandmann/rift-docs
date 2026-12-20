type Properties = Record<string, string | number | boolean>;

declare global {
  interface Window {
    umami?: { track(name: string, data: Properties): Promise<unknown> };
  }
}

export async function track(name: string, data: Properties) {
  try {
    await window.umami?.track(name, data);
  } catch {
    // Analytics must never interrupt copying or navigation.
  }
}

const base = import.meta.env.BASE_URL.replace(/\/$/, "");
const page = location.pathname.slice(base.length) || "/";

function trackLink(event: MouseEvent) {
  if (event.type === "auxclick" && event.button !== 1) return;
  const link = event.target instanceof Element && event.target.closest("a");
  if (!link || !/^https?:$/.test(link.protocol)) return;

  if (link.closest("#starlight__search")) {
    void track("search_result_click", { destination: link.pathname.slice(base.length) });
  } else if (link.dataset.cta) {
    void track("homepage_cta", { placement: link.dataset.cta });
  } else if (link.origin !== location.origin) {
    const destinations: Record<string, string> = {
      "github.com/acsandmann/rift": "github",
      "github.com/acsandmann/rift/issues": "issues",
      "github.com/acsandmann/rift/releases": "releases",
      "github.com/acsandmann/homebrew-tap/blob/main/Formula/rift.rb": "homebrew_formula",
      "github.com/sponsors/acsandmann": "sponsor",
      "matrix.to": "matrix",
    };
    const key = link.hostname + link.pathname.replace(/\/$/, "");
    const placement = link.closest("footer") ? "footer"
      : link.closest("header, .apple-social-link") ? "header" : "content";
    const destination = destinations[key] ?? link.hostname;
    const support = page === "/guides/troubleshooting/" && placement === "content"
      && (destination === "issues" || destination === "matrix");
    void track("outbound_click", { destination, placement, ...(support && { purpose: "support" }) });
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
      const source = page.replace(/^\/|\/$/g, "");
      if (code === "brew install acsandmann/tap/rift") {
        void track("install_copy", { method: "homebrew", source });
      } else if (code.startsWith("tar -xzf rift-universal-macos-")) {
        void track("install_copy", { method: "archive", source });
      } else if (code.startsWith("rift service install")) {
        void track("service_copy", { source });
      } else if (block.querySelector('pre[data-language="toml"]')) {
        const headings = document.querySelectorAll(".sl-markdown-content :is(h2,h3,h4)[id]");
        const heading = Array.from(headings).reverse().find(
          (h) => h.compareDocumentPosition(block) & Node.DOCUMENT_POSITION_FOLLOWING
        );
        const examples = document.querySelectorAll('.expressive-code pre[data-language="toml"]');
        const index = Array.from(examples).indexOf(block.querySelector("pre")!) + 1;
        void track("config_copy", { section: source, example: heading?.id ?? "overview", index });
      }
    }
  });
  document.querySelectorAll(".expressive-code .copy [aria-live]").forEach((region) => {
    observer.observe(region, { childList: true });
  });
}

function observeSearch() {
  const search = document.querySelector("#starlight__search");
  if (!search) return;
  let reported = false;
  let timer: number;
  search.addEventListener("input", () => {
    reported = false;
    clearTimeout(timer);
  });
  // Wait for Pagefind to finish rendering and the reader to pause typing.
  new MutationObserver(() => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      const input = search.querySelector("input")?.value.trim();
      const message = search.querySelector(".pagefind-ui__message")?.textContent;
      if (!reported && input && message === "No results for " + input) {
        reported = true;
        void track("search_no_results", { query_length: input.length });
      }
    }, 600);
  }).observe(search, { childList: true, subtree: true, characterData: true });
}

export function initAnalytics() {
  document.addEventListener("click", trackLink, true);
  document.addEventListener("auxclick", trackLink, true);
  document.querySelector(".layout-explorer")?.addEventListener("change", ({ target }) => {
    if (target instanceof HTMLInputElement && target.name === "rift-layout") {
      void track("layout_select", { layout: target.id.slice("layout-".length) });
    }
  });
  observeSearch();
  observeCopies();

  const feedback = document.querySelector<HTMLElement>(".docs-feedback");
  if (feedback && window.umami && navigator.doNotTrack !== "1") {
    feedback.hidden = false;
    feedback.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        void track("docs_feedback", { helpful: button.value === "yes", page });
        feedback.querySelectorAll("button").forEach((option) => option.remove());
        feedback.querySelector("span")!.textContent = "Thanks for your feedback!";
      });
    });
  }
}
