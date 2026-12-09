import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import starlight from '@astrojs/starlight';
import starlightThemeApple from 'starlight-theme-apple';
import starlightBlog from 'starlight-blog';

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
  markdown: { processor: satteri({ hastPlugins: base ? [prefixContentUrls] : [] }) },
  redirects: {
    '/ecosystem/plugins/': `${base}/ecosystem/integrations/`,
    '/guides/keybindings/': `${base}/guides/window-management/#customize-keyboard-shortcuts`,
    '/guides/gestures/': `${base}/guides/window-management/#trackpad-gestures`,
    '/guides/multiple-displays/': `${base}/guides/workspaces/#multiple-displays`,
  },
  integrations: [starlight({
    title: 'rift',
    customCss: ['./src/styles/wordmark.css'],
    components: { Hero: './src/components/home/HomeHero.astro' },
    description: 'rift, a tiling window manager for macOS',
    social: [
      { icon: 'github', label: 'GitHub', href: 'https://github.com/acsandmann/rift' },
      { icon: 'matrix', label: 'Matrix', href: 'https://matrix.to/#/%23rift:matrix.org' },
      { icon: 'heart', label: 'Sponsor Rift', href: 'https://github.com/sponsors/acsandmann' },
    ],
    sidebar: [
      { label: 'Start here', items: ['index', 'quick-start', 'installation', 'configuration', 'changelog'] },
      {
        label: 'Guides',
        collapsed: true,
        items: [
          { label: 'Adjust layouts', slug: 'guides/layouts' },
          { label: 'Windows and controls', slug: 'guides/window-management' },
          { label: 'Workspaces and displays', slug: 'guides/workspaces' },
          { label: 'App rules', slug: 'guides/app-rules' },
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
          { label: 'Master-stack', slug: 'layouts/master-stack' },
          { label: 'Stack', slug: 'layouts/stack' },
          { label: 'Scrolling', slug: 'layouts/scrolling' },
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
          { label: 'General settings', slug: 'reference/configuration/general' },
          { label: 'Window dragging', slug: 'reference/configuration/drag-drop' },
          { label: 'Layout settings', slug: 'reference/configuration/layouts' },
          { label: 'Scrolling settings', slug: 'reference/configuration/scrolling' },
          { label: 'Gesture settings', slug: 'reference/configuration/gestures' },
          { label: 'UI settings', slug: 'reference/configuration/ui' },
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
      starlightBlog({ navigation: 'none', metrics: { readingTime: true } }),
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
        socialAttrs: {
          github: { 'data-umami-event': 'github_link' },
          matrix: { 'data-umami-event': 'matrix_link' },
          heart: { 'data-umami-event': 'sponsor_header_link' },
        },
        footer: {
          groups: [],
          links: [
            {
              label: 'support rift’s development',
              link: 'https://github.com/sponsors/acsandmann',
              icon: 'heart',
              attrs: { 'data-umami-event': 'sponsor_footer_link' },
            },
          ],
        },
      }),
    ],
    head: [{
      tag: 'script',
      attrs: {
        defer: true,
        src: `${base}/js/x.js`,
        'data-website-id': '0a216d3d-864b-4197-8c41-cf9d6ba1a7a1',
        'data-host-url': 'https://cloud.umami.is',
      },
    }],
  })]
});
