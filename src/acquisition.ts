const sources: Record<string, string[]> = {
  ai: ["chatgpt", "claude", "perplexity", "gemini", "copilot", "grok"],
  search: ["google", "bing", "duckduckgo", "brave", "kagi", "yahoo"],
  community: ["reddit", "hackernews", "lobsters", "mastodon", "discord", "bluesky", "x"],
  developer: ["github", "homebrew"],
  directory: ["alternativeto", "producthunt"],
};

const domains: Record<string, string> = {
  "chatgpt.com": "chatgpt", "chat.openai.com": "chatgpt", "claude.ai": "claude",
  "perplexity.ai": "perplexity", "gemini.google.com": "gemini", "copilot.microsoft.com": "copilot",
  "grok.com": "grok", "google.com": "google", "bing.com": "bing", "duckduckgo.com": "duckduckgo",
  "search.brave.com": "brave", "kagi.com": "kagi", "search.yahoo.com": "yahoo",
  "reddit.com": "reddit", "redd.it": "reddit", "news.ycombinator.com": "hackernews",
  "lobste.rs": "lobsters", "mastodon.social": "mastodon", "discord.com": "discord",
  "bsky.app": "bluesky", "x.com": "x", "t.co": "x", "github.com": "github", "brew.sh": "homebrew",
  "alternativeto.net": "alternativeto", "producthunt.com": "producthunt",
};

export function acquisition(url: URL, referrer: string) {
  const ref = referrer ? new URL(referrer) : undefined;
  const origin = !ref ? "direct" : ref.origin === url.origin ? "internal" : "external";
  const tag = url.searchParams.get("utm_source")?.toLowerCase();
  const host = tag || ref?.hostname || "";
  const domain = Object.keys(domains).find(d => host === d || host.endsWith("." + d));
  const regionalGoogle = /^google\.(?:[a-z]{2}|co\.[a-z]{2}|com\.[a-z]{2})$/.test(host.replace(/^www\./, ""));
  const source = domain ? domains[domain] : regionalGoogle ? "google" : host;
  const channel = Object.keys(sources).find(key => sources[key].includes(source));
  const fallback = tag ? "campaign" : origin === "external" ? "referral" : origin;
  return { origin, channel: channel ?? fallback, ref_source: channel ? source : fallback };
}
