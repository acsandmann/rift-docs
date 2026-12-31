import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contentRoot = path.join(root, 'src/content/docs');
const publicRoot = path.join(root, 'public');

const siteOrigin = (process.env.SITE_ORIGIN ?? 'https://rift.software').replace(/\/$/, '');
const siteBase = (process.env.SITE_BASE ?? '/').replace(/\/$/, '');
const siteUrl = `${siteOrigin}${siteBase}`;

const SUMMARY = 'Rift is a free, open-source tiling window manager for macOS supporting six layouts (Traditional, BSP, Master Stack, Stack, Scrolling, Floating), virtual workspaces, trackpad gestures, app rules, binding modes, and a JSON IPC CLI (`rift-cli`).';

// Curated order matching the Starlight sidebar in astro.config.mjs.
const SECTIONS = [
  {
    label: 'Start here',
    slugs: ['quick-start', 'installation', 'guides/shortcuts', 'configuration'],
  },
  {
    label: 'Guides',
    slugs: [
      'guides/window-management',
      'guides/layouts',
      'guides/workspaces',
      'guides/overview',
      'guides/saved-layouts',
      'guides/app-rules',
      'guides/updates',
      'guides/troubleshooting',
    ],
  },
  {
    label: 'Layouts',
    slugs: [
      'layouts',
      'layouts/traditional',
      'layouts/bsp',
      'layouts/master-stack',
      'layouts/stack',
      'layouts/scrolling',
      'layouts/floating',
    ],
  },
  {
    label: 'Ecosystem',
    slugs: ['ecosystem/integrations', 'ecosystem/configurations'],
  },
  {
    label: 'Configuration reference',
    slugs: [
      'reference/configuration',
      'reference/configuration/general',
      'reference/configuration/drag-drop',
      'reference/configuration/layouts',
      'reference/configuration/scrolling',
      'reference/configuration/gestures',
      'reference/configuration/ui',
      'reference/configuration/virtual-workspaces',
      'reference/configuration/app-rules',
      'reference/configuration/keybindings',
      'reference/configuration/binding-modes',
      'reference/configuration/modifiers',
      'reference/configuration/commands',
    ],
  },
  {
    label: 'CLI reference',
    slugs: [
      'reference/cli',
      'reference/cli/query',
      'reference/cli/execute',
      { directory: 'reference/cli/execute' },
      'reference/cli/subscribe',
      'reference/cli/service',
    ],
  },
  {
    label: 'Optional',
    optional: true,
    slugs: ['changelog', { directory: 'blog' }],
  },
];

const EXCLUDED_SLUGS = new Set(['', '404']);

function filesUnder(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name);
    if (entry.isDirectory()) return filesUnder(target);
    return entry.name.endsWith('.md') || entry.name.endsWith('.mdx') ? [target] : [];
  });
}

function fileToSlug(filePath) {
  const rel = path.relative(contentRoot, filePath).replaceAll(path.sep, '/');
  const withoutExt = rel.replace(/\.mdx?$/, '');
  if (withoutExt === 'index') return '';
  if (withoutExt.endsWith('/index')) return withoutExt.slice(0, -'/index'.length);
  return withoutExt;
}

function unquoteYaml(value) {
  const trimmed = value.trim();
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    const inner = trimmed.slice(1, -1);
    return trimmed.startsWith('"')
      ? inner.replace(/\\(["\\])/g, '$1')
      : inner.replace(/''/g, "'");
  }
  return trimmed;
}

function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: source };
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z0-9_-]+):\s*(.+)$/);
    if (field) data[field[1]] = unquoteYaml(field[2]);
  }
  return { data, body: source.slice(match[0].length) };
}

function decodeHtmlEntities(text) {
  return text
    .replaceAll('&quot;', '"')
    .replaceAll('&#39;', "'")
    .replaceAll('&apos;', "'")
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&amp;', '&');
}

function absoluteUrl(href) {
  if (href.startsWith('/') && !href.startsWith('//')) {
    return `${siteUrl}${href}`;
  }
  return href;
}

function inlineHtmlToMarkdown(html) {
  let out = html;
  // Remove decorative icons inside links/labels.
  out = out.replace(/<span[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/span>/g, '');
  // Convert inline code before links so anchors inside CLI signatures don't emit markdown links inside backticks.
  out = out.replace(/<code>([\s\S]*?)<\/code>/g, (_, inner) => {
    const cleaned = decodeHtmlEntities(inner.replace(/<[^>]+>/g, ''));
    return `\`${cleaned}\``;
  });
  out = out.replace(/<a\s+[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, inner) => {
    const label = inlineHtmlToMarkdown(inner).trim();
    return `[${label}](${absoluteUrl(href)})`;
  });
  out = out.replace(/<strong>([\s\S]*?)<\/strong>/g, (_, inner) => `**${inlineHtmlToMarkdown(inner).trim()}**`);
  out = out.replace(/<em>([\s\S]*?)<\/em>/g, (_, inner) => `*${inlineHtmlToMarkdown(inner).trim()}*`);
  // Unwrap remaining inline wrappers like <span class="chord">, <kbd>, <time>, <p>.
  out = out.replace(/<\/?(?:span|kbd|time|p|div)[^>]*>/g, '');
  out = decodeHtmlEntities(out);
  return out.replace(/[ \t]+/g, ' ').trim();
}

function convertAdmonitions(text) {
  return text.replace(
    /^:::(note|tip|caution|warning|danger)(?:\[([^\]]*)\])?\r?\n([\s\S]*?)^:::\s*$/gm,
    (_, kind, title, body) => {
      const heading = title ? title.trim() : kind.charAt(0).toUpperCase() + kind.slice(1);
      const lines = body.trim().split(/\r?\n/).map((line) => (line.trim() ? `> ${line}` : '>'));
      return `> **${heading}**\n${lines.join('\n')}\n`;
    },
  );
}

function cleanProseChunk(chunk) {
  let out = chunk;

  // Strip HTML comments and MDX imports/components.
  out = out.replace(/<!--[\s\S]*?-->/g, '');
  out = out.replace(/^import\s+.+$/gm, '');
  out = out.replace(/<(?:LayoutPlayground|LayoutGallery|LayoutDiagram)\b[^>]*\/>/g, '');

  // Convert Starlight :::note / :::tip / :::caution blocks to blockquotes.
  out = convertAdmonitions(out);

  // Convert <figure> blocks (keep caption if present, drop <video>/<source>).
  out = out.replace(/<figure\b[^>]*>([\s\S]*?)<\/figure>/g, (_, inner) => {
    const caption = inner.match(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/);
    return caption ? `- ${inlineHtmlToMarkdown(caption[1])}\n` : '';
  });

  // Convert declaration code blocks (<pre class="apple-declaration"><code>...</code></pre>).
  out = out.replace(/<pre\b[^>]*>\s*<code>([\s\S]*?)<\/code>\s*<\/pre>/g, (_, inner) => {
    const text = decodeHtmlEntities(inner.replace(/<[^>]+>/g, '')).trim();
    return `\n\`\`\`\n${text}\n\`\`\`\n`;
  });

  // Convert <dl> metadata and parameter lists from innermost outward so nested <dl>s work cleanly.
  const innermostDl = /<dl\b([^>]*)>((?:(?!<dl\b)[\s\S])*?)<\/dl>/g;
  while (innermostDl.test(out)) {
    out = out.replace(innermostDl, (_, attrs, inner) => {
      const items = [];
      for (const match of inner.matchAll(/<div>\s*<dt>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>\s*<\/div>/g)) {
        const term = inlineHtmlToMarkdown(match[1]);
        const desc = inlineHtmlToMarkdown(match[2]);
        items.push({ term, desc });
      }
      if (!items.length) return '';
      // If this <dl> is nested inside a <dd>, format inline so the parent bullet stays on one line.
      if (attrs.includes('apple-meta') && !inner.includes('\n')) {
        return `\n${items.map(({ term, desc }) => `- **${term}**: ${desc}`).join('\n')}\n`;
      }
      return `\n${items.map(({ term, desc }) => `- **${term}**: ${desc}`).join('\n')}\n`;
    });
  }

  // Collapse bullets that ended up inside a parent bullet from nested <dl>s.
  out = out.replace(/^(- \*\*[^*]+\*\*: )(?:\n)?- \*\*/gm, '$1**');

  // Convert compact value lists (<ul class="apple-values">) into a single inline list.
  out = out.replace(/<ul\s+class="apple-values"[^>]*>([\s\S]*?)<\/ul>/g, (_, inner) => {
    const values = [...inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)]
      .map((m) => inlineHtmlToMarkdown(m[1]))
      .filter(Boolean);
    return values.length ? `${values.join(', ')}\n` : '';
  });

  // Convert topic lists (<ul class="apple-topics">).
  out = out.replace(/<ul\s+class="apple-topics"[^>]*>([\s\S]*?)<\/ul>/g, (_, inner) => {
    const items = [];
    for (const match of inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)) {
      const link = match[1].match(/<a\s+[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/);
      const desc = match[1].match(/<p[^>]*>([\s\S]*?)<\/p>/);
      if (link) {
        const title = inlineHtmlToMarkdown(link[2]);
        const url = absoluteUrl(link[1]);
        const summary = desc ? `: ${inlineHtmlToMarkdown(desc[1])}` : '';
        items.push(`- [${title}](${url})${summary}`);
      } else {
        items.push(`- ${inlineHtmlToMarkdown(match[1])}`);
      }
    }
    return items.length ? `\n${items.join('\n')}\n` : '';
  });

  // Convert any remaining <ul> / <li> lists (e.g. status badges).
  out = out.replace(/<ul\b[^>]*>([\s\S]*?)<\/ul>/g, (_, inner) => {
    const items = [...inner.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)]
      .map((m) => `- ${inlineHtmlToMarkdown(m[1])}`)
      .filter((line) => line !== '- ');
    return items.length ? `\n${items.join('\n')}\n` : '';
  });

  // Convert <p class="apple-label">Label</p> into bold labels.
  out = out.replace(/<p\s+class="apple-label"[^>]*>([\s\S]*?)<\/p>/g, (_, inner) => {
    return `\n**${inlineHtmlToMarkdown(inner)}**\n`;
  });

  // Convert remaining <p> tags.
  out = out.replace(/<p\b[^>]*>([\s\S]*?)<\/p>/g, (_, inner) => {
    const text = inlineHtmlToMarkdown(inner);
    return text ? `\n${text}\n` : '';
  });

  // Convert standalone <a> buttons/links and inline <code> tags.
  out = out.replace(/<a\s+[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, href, inner) => {
    const label = inlineHtmlToMarkdown(inner);
    return `[${label}](${absoluteUrl(href)})`;
  });
  out = out.replace(/<code>([\s\S]*?)<\/code>/g, (_, inner) => {
    const cleaned = decodeHtmlEntities(inner.replace(/<[^>]+>/g, ''));
    return `\`${cleaned}\``;
  });

  // Strip structural wrappers like <section>.
  out = out.replace(/<\/?section\b[^>]*>/g, '');

  // Rewrite root-relative markdown links to absolute URLs (skip images).
  out = out.replace(/(?<!!)\[([^\]]+)\]\((\/(?!\/)[^)]+)\)/g, (_, label, target) => {
    return `[${label}](${absoluteUrl(target)})`;
  });

  // Strip root-relative markdown images that don't add text value, or keep alt text.
  out = out.replace(/!\[([^\]]*)\]\((\/(?!\/)[^)]+)\)/g, (_, alt) => (alt ? `*[${alt}]*` : ''));

  return out;
}

function shiftHeadings(markdown, delta) {
  return markdown.replace(/^(#{1,6})(\s+)/gm, (_, hashes, space) => {
    const level = Math.min(6, hashes.length + delta);
    return `${'#'.repeat(level)}${space}`;
  });
}

function cleanMarkdown(body) {
  // Split around fenced code blocks so code examples are never mangled.
  const parts = body.split(/(```[\s\S]*?```)/g);
  const cleaned = parts
    .map((part, index) => (index % 2 === 1 ? part : cleanProseChunk(part)))
    .join('');

  // Shift headings outside code fences so page content nests under `## Page Title`.
  const shifted = cleaned
    .split(/(```[\s\S]*?```)/g)
    .map((part, index) => (index % 2 === 1 ? part : shiftHeadings(part, 1)))
    .join('');

  return shifted
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function loadPages() {
  const map = new Map();
  for (const filePath of filesUnder(contentRoot)) {
    const slug = fileToSlug(filePath);
    if (EXCLUDED_SLUGS.has(slug)) continue;
    const raw = fs.readFileSync(filePath, 'utf8');
    const { data, body } = parseFrontmatter(raw);
    map.set(slug, {
      slug,
      filePath,
      title: data.title || slug,
      description: data.description || '',
      url: `${siteUrl}/${slug}/`,
      body,
    });
  }
  return map;
}

function buildSections(pageMap) {
  const seen = new Set();
  const resolved = [];

  for (const section of SECTIONS) {
    const pages = [];
    for (const entry of section.slugs) {
      if (typeof entry === 'string') {
        const page = pageMap.get(entry);
        if (page && !seen.has(entry)) {
          seen.add(entry);
          pages.push(page);
        }
      } else if (entry.directory) {
        const prefix = `${entry.directory}/`;
        const matching = [...pageMap.keys()]
          .filter((slug) => slug.startsWith(prefix) && !seen.has(slug))
          .sort();
        for (const slug of matching) {
          seen.add(slug);
          pages.push(pageMap.get(slug));
        }
      }
    }
    if (pages.length) {
      resolved.push({ label: section.label, optional: Boolean(section.optional), pages });
    }
  }

  // Include any remaining pages so newly added docs are never silently omitted.
  const leftover = [...pageMap.keys()].filter((slug) => !seen.has(slug)).sort();
  if (leftover.length) {
    resolved.push({
      label: 'Other',
      optional: false,
      pages: leftover.map((slug) => pageMap.get(slug)),
    });
  }

  return resolved;
}

function renderShort(sections) {
  const lines = [
    '# Rift',
    '',
    `> ${SUMMARY}`,
    '',
    `Full documentation: ${siteUrl}/llms-full.txt`,
    `JSON Schema: ${siteUrl}/schema/rift-config.schema.json`,
    'Source: https://github.com/acsandmann/rift',
    '',
  ];

  for (const section of sections) {
    lines.push(`## ${section.label}`, '');
    for (const page of section.pages) {
      const desc = page.description ? `: ${page.description}` : '';
      lines.push(`- [${page.title}](${page.url})${desc}`);
    }
    lines.push('');
  }

  return `${lines.join('\n').trim()}\n`;
}

function renderFull(sections) {
  const lines = [
    '# Rift Documentation',
    '',
    `> ${SUMMARY}`,
    '',
    `Index: ${siteUrl}/llms.txt`,
    `JSON Schema: ${siteUrl}/schema/rift-config.schema.json`,
    'Source: https://github.com/acsandmann/rift',
    '',
  ];

  for (const section of sections) {
    if (section.optional) continue;
    lines.push(`# ${section.label}`, '');
    for (const page of section.pages) {
      const cleaned = cleanMarkdown(page.body);
      lines.push(`## ${page.title}`, '');
      lines.push(`Source: ${page.url}`, '');
      if (cleaned) lines.push(cleaned, '');
      lines.push('---', '');
    }
  }

  return `${lines.join('\n').trim()}\n`;
}

const pageMap = loadPages();
const sections = buildSections(pageMap);

const shortText = renderShort(sections);
const fullText = renderFull(sections);

fs.mkdirSync(publicRoot, { recursive: true });
fs.writeFileSync(path.join(publicRoot, 'llms.txt'), shortText, 'utf8');
fs.writeFileSync(path.join(publicRoot, 'llms-full.txt'), fullText, 'utf8');

const includedCount = sections.filter((s) => !s.optional).reduce((n, s) => n + s.pages.length, 0);
const totalCount = sections.reduce((n, s) => n + s.pages.length, 0);
console.log(
  `Generated public/llms.txt (${totalCount} links, ${(shortText.length / 1024).toFixed(1)} KB) and public/llms-full.txt (${includedCount} pages, ${(fullText.length / 1024).toFixed(1)} KB).`,
);
