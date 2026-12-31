import { defineRouteMiddleware } from '@astrojs/starlight/route-data';

const pageTitles: Record<string, string> = {
  installation: 'Install Rift on macOS and grant Accessibility access',
  'quick-start': 'Tile your first windows on Mac | Rift quick start',
  configuration: 'Configure Rift with Settings or TOML',
  'guides/window-management': 'Move and resize windows on macOS | Rift',
  'guides/workspaces': 'Manage workspaces across multiple displays | Rift',
  'guides/shortcuts': 'Keyboard shortcuts for tiling windows on Mac | Rift',
  layouts: 'Window layouts for macOS | Rift',
  'layouts/scrolling': 'Scrolling window tiling for macOS | Rift',
};

export const onRequest = defineRouteMiddleware(({ locals, site }) => {
  const route = locals.starlightRoute;
  const { id, entry } = route;

  // Keep main readable and crawlable so crawlers can see the noindex directive.
  const latest = import.meta.env.BASE_URL.replace(/\/$/, '') === '/latest';
  if (latest) {
    route.head = route.head.filter(({ attrs }) => attrs?.rel !== 'sitemap');
    route.head.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex' } });
  }

  // Qualify short generated titles without changing the heading or sidebar.
  const title = route.head.find(({ tag }) => tag === 'title');
  if (title) {
    const name = entry.data.title;
    if (Object.hasOwn(pageTitles, id)) title.content = pageTitles[id];
    else if (id.startsWith('reference/configuration/')) title.content = `${name} | Rift configuration`;
    else if (id.startsWith('reference/cli/')) title.content = `${name} | Rift CLI`;
    else if (id.startsWith('layouts/')) title.content = `${name} for macOS | Rift`;
  }

  if (id !== '' || latest || !site) return;
  const url = site.href;
  const publisher = { '@id': `${url}#project` };
  route.head.push({
    tag: 'script',
    attrs: { type: 'application/ld+json' },
    content: JSON.stringify({
      '@context': 'https://schema.org',
      '@graph': [
        { '@type': 'Organization', ...publisher, name: 'Rift project', url, logo: `${url}apple-touch-icon.png` },
        { '@type': 'WebSite', '@id': `${url}#website`, name: 'Rift', url, publisher },
        {
          '@type': 'SoftwareApplication',
          '@id': `${url}#app`,
          name: 'Rift',
          url,
          publisher,
          description: entry.data.description,
          operatingSystem: 'macOS',
          applicationCategory: 'UtilitiesApplication',
          isAccessibleForFree: true,
          offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
          sameAs: 'https://github.com/acsandmann/rift',
          installUrl: `${url}installation/`,
        },
      ],
    }).replaceAll('<', '\\u003c'),
  });
});
