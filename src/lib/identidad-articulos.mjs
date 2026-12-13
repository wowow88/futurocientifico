// Preserve functional query parameters; discard only known tracking parameters.
export function limpiarUrl(value) {
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol)) return '';
    url.hash = '';
    for (const key of [...url.searchParams.keys()]) {
      if (/^utm_/i.test(key) || /^(fbclid|gclid|mc_cid|mc_eid)$/i.test(key)) url.searchParams.delete(key);
    }
    url.searchParams.sort();
    return url.href;
  } catch { return ''; }
}

export function identidadArticulo(item) {
  const url = limpiarUrl(item.url || item.link || '');
  const doi = String(item.doi || url.match(/\/(?:doi\/(?:abs\/|full\/|pdf\/)?)(10\.[^?#]+)/i)?.[1] ||
    (/^https?:\/\/(?:dx\.)?doi\.org\/(10\.[^?#]+)/i.exec(url)?.[1] ?? '')).toLowerCase();
  if (doi) return 'doi:' + doi.replace(/^https?:\/\/(?:dx\.)?doi\.org\//, '');
  if (!url) return '';
  const canonical = new URL(url);
  // These two hosts expose the same ESA news path.
  if (['www.esa.int', 'new.esa.int'].includes(canonical.hostname)) canonical.hostname = 'www.esa.int';
  return 'url:' + canonical.href;
}

export function deduplicarArticulos(items) {
  const unique = new Map();
  const result = [];
  for (const original of items) {
    const item = { ...original };
    const key = identidadArticulo(item);
    const previous = key && unique.get(key);
    if (!previous) {
      result.push(item);
      if (key) unique.set(key, item);
      continue;
    }
    // Keep provenance when aliases of the same publication are consolidated.
    previous.source_urls = [...new Set([
      previous.url, ...(previous.source_urls || []), item.url, ...(item.source_urls || []),
    ].filter(Boolean))];
    if (previous.title === item.title && (!previous.title_es || previous.title_es === previous.title) && item.title_es && item.title_es !== item.title) {
      previous.title_es = item.title_es;
    }
  }
  return result;
}
