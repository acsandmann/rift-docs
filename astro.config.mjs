import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import starlightThemeApple from 'starlight-theme-apple';
import starlightBlog from 'starlight-blog';
import { riftVersion } from './scripts/rift-version.mjs';
import { beforeSend } from './src/umami.mjs';
import { keycaps } from './src/keycaps.mjs';

const base = (process.env.SITE_BASE ?? '/').replace(/\/$/, '');

const prefixContentUrls = {
  name: 'rift-content-urls',
  element: {
    filter: ['a', 'img', 'source', 'video'],
    visit(node, context) {
      for (const attribute of ['href', 'src', 'poster']) {
        const url = node.properties?.[attribute];
        if (typeof url === 'string' && /^\/(?!\/)/.test(url)) {
          context.setProperty(node, attribute, `${base}${url}`);
        }
      }
    },
  },
  raw(node) {
    // The generated reference also includes links written as HTML.
    const value = node.value.replace(/(\s(?:href|src|poster)\s*=\s*["'])\/(?!\/)/g, `$1${base}/`);
    if (value !== node.value) return { type: 'raw', value };
  },
};

export default defineConfig({
  site: 'https://rift.software',
  base: base || '/',
  vite: { define: { __RIFT_VERSION__: JSON.stringify(riftVersion()) } },
  markdown: { processor: satteri({ hastPlugins: base ? [keycaps, prefixContentUrls] : [keycaps] }) },
  redirects: {
    '/ecosystem/plugins/': `${base}/ecosystem/integrations/`,
    '/guides/keybindings/': `${base}/guides/window-management/#customize-keyboard-shortcuts`,
    '/guides/gestures/': `${base}/guides/window-management/#trackpad-gestures`,
    '/guides/multiple-displays/': `${base}/guides/workspaces/#multiple-displays`,
  },
  integrations: [starlight({
    title: 'rift',
    routeMiddleware: './src/seo.ts',
    customCss: ['./src/styles/wordmark.css', './src/styles/keycaps.css', './src/styles/tiling.css'],
    components: {
      Hero: './src/components/home/HomeHero.astro',
      // The Apple theme leaves this footer slot empty.
      Pagination: './src/components/Feedback.astro',
    },
    description: 'rift, a tiling window manager for macOS',
    social: [
      { icon: 'github', label: 'GitHub', href: 'https://github.com/acsandmann/rift' },
    ],
    sidebar: [
      { label: 'Start here', items: ['quick-start', 'installation', 'guides/shortcuts', 'configuration', 'changelog'] },
      {
        label: 'Guides',
        collapsed: true,
        items: [
          { label: 'Windows and controls', slug: 'guides/window-management' },
          { label: 'Adjust layouts', slug: 'guides/layouts' },
          { label: 'Workspaces and displays', slug: 'guides/workspaces' },
          { label: 'Find a window in Overview', slug: 'guides/overview' },
          { label: 'Save and restore a layout', slug: 'guides/saved-layouts' },
          { label: 'App rules', slug: 'guides/app-rules' },
          { label: 'Keep Rift up to date', slug: 'guides/updates' },
          { label: 'Troubleshooting', slug: 'guides/troubleshooting' },
        ],
      },
      {
        label: 'Layouts',
        collapsed: false,
        items: [
          { label: 'Overview', slug: 'layouts' },
          { label: 'Traditional', slug: 'layouts/traditional' },
          { label: 'BSP', slug: 'layouts/bsp' },
          { label: 'Master Stack', slug: 'layouts/master-stack' },
          { label: 'Stack', slug: 'layouts/stack' },
          { label: 'Scrolling', slug: 'layouts/scrolling' },
          { label: 'Floating', slug: 'layouts/floating' },
        ],
      },
      {
        label: 'Ecosystem',
        collapsed: true,
        items: [
          { label: 'Integrations', slug: 'ecosystem/integrations' },
          { label: 'Community configurations', slug: 'ecosystem/configurations' },
        ],
      },
      {
        label: 'Configuration reference',
        collapsed: true,
        items: [
          { label: 'Overview', slug: 'reference/configuration' },
          { label: 'General', slug: 'reference/configuration/general' },
          { label: 'Drag and drop', slug: 'reference/configuration/drag-drop' },
          { label: 'Layouts', slug: 'reference/configuration/layouts' },
          { label: 'Scrolling', slug: 'reference/configuration/scrolling' },
          { label: 'Gestures', slug: 'reference/configuration/gestures' },
          { label: 'User interface', slug: 'reference/configuration/ui' },
          { label: 'Virtual workspaces', slug: 'reference/configuration/virtual-workspaces' },
          { label: 'App rules', slug: 'reference/configuration/app-rules' },
          { label: 'Keybindings', slug: 'reference/configuration/keybindings' },
          { label: 'Binding modes', slug: 'reference/configuration/binding-modes' },
          { label: 'Modifier combinations', slug: 'reference/configuration/modifiers' },
          { label: 'Commands and startup', slug: 'reference/configuration/commands' },
        ],
      },
      {
        label: 'CLI reference',
        collapsed: true,
        items: [
          { label: 'Overview', slug: 'reference/cli' },
          { label: 'Query', slug: 'reference/cli/query' },
          {
            label: 'Execute',
            collapsed: true,
            items: [{ autogenerate: { directory: 'reference/cli/execute' } }],
          },
          { label: 'Subscribe', slug: 'reference/cli/subscribe' },
          { label: 'Service', slug: 'reference/cli/service' },
        ],
      },
    ],
    editLink: { baseUrl: 'https://github.com/acsandmann/rift-docs/edit/main/' },
    plugins: [
      starlightBlog({ navigation: 'none', postCount: 10, metrics: { readingTime: true } }),
      {
        name: 'rift-hide-rss-social-link',
        hooks: {
          'config:setup'({ config, updateConfig }) {
            updateConfig({ social: config.social?.filter(({ icon }) => icon !== 'rss') });
          },
        },
      },
      starlightThemeApple({
        nav: [
          { label: 'Install', link: '/installation/' },
          { label: 'Guides', link: '/guides/window-management/' },
          { label: 'Reference', link: '/reference/configuration/' },
        ],
        footer: {
          groups: [],
          links: [
            {
              label: 'by acsandmann',
              link: 'https://github.com/acsandmann',
              icon: 'heart',
              attrs: {
                'data-credit': 'made with',
                'aria-label': 'made with love by acsandmann',
              },
            },
            { label: 'Matrix', link: 'https://matrix.to/#/%23rift:matrix.org' },
            {
              label: 'Sponsor Rift',
              link: 'https://github.com/sponsors/acsandmann',
            },
          ],
        },
      }),
    ],
    head: [{
      // Pages that were tiled stay tiled. See `src/components/docs/tiling.ts`.
      tag: 'script',
      content: 'try{let t=JSON.parse(sessionStorage.getItem("rift:tiles"));t&&(document.documentElement.dataset.tiled="",document.documentElement.style.cssText+=t.css)}catch{}',
    }, {
      tag: 'link',
      attrs: { rel: 'apple-touch-icon', href: `${base}/apple-touch-icon.png` },
    }, {
      tag: 'meta',
      attrs: { property: 'og:image', content: 'https://rift.software/og.jpg' },
    }, {
      tag: 'meta',
      attrs: { property: 'og:image:alt', content: 'A Mac with its windows tiled by Rift' },
    }, {
      tag: 'script',
      content: `window.riftBeforeSend = ${beforeSend.toString()};`,
    }, {
      tag: 'script',
      attrs: {
        defer: true,
        'data-before-send': 'riftBeforeSend',
        'data-performance': 'true',
        'data-errors': 'true',
        'data-release': process.env.GITHUB_SHA?.slice(0, 12) || 'local',
        'data-environment': base === '/latest' ? 'latest' : 'stable',
        src: 'https://analytics.atticus.pw/rift-tracker.js',
        'data-domains': 'rift.software',
        'data-tag': base === '/latest' ? 'latest' : 'stable',
        'data-do-not-track': 'true',
        'data-exclude-hash': 'true',
        'data-website-id': 'd99e6c2d-a79f-4e27-b9df-87047463ccc7',
      },
    }],
  })]
});
