// Inlined before the deferred tracker. Keep this function self-contained.
export function beforeSend(type, payload) {
  if (navigator.globalPrivacyControl) return false;
  if (type === 'error') {
    // Never forward exception text, arbitrary stack frames or extension URLs.
    const frame = payload.stack?.split(location.origin + '/').slice(1)
      .map(part => part.match(/^(?:latest\/)?_astro\/([\w.-]+\.js:\d+:\d+)/)?.[1]).find(Boolean);
    if (!frame) return false;
    const name = /^(Type|Reference|Range|Syntax|URI|Eval)?Error$/.test(payload.name) ? payload.name : 'Error';
    return { ...payload, name, message: name + ' in ' + frame, stack: 'at /_astro/' + frame,
      url: location.pathname, fingerprint: [name, frame], tags: {} };
  }
  // Preserve intentional campaign labels for Umami's UTM report, never search text.
  const url = new URL(payload.url, location.origin);
  const campaign = new URLSearchParams();
  for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']) {
    const value = url.searchParams.get(key);
    if (value && /^[a-z0-9._-]{1,64}$/i.test(value)) campaign.set(key, value);
  }
  url.search = campaign.toString();
  url.hash = '';
  const ref = payload.referrer && new URL(payload.referrer, location.origin);
  return { ...payload, url: url.href, referrer: ref ? (ref.origin === location.origin ? ref.pathname : ref.origin) : '' };
}
