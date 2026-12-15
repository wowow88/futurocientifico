// Preserve functional query parameters; discard only known tracking parameters.
export function urlPublicacionAmbigua(value) {
  try {
    const u = new URL(value);
    return u.hostname === 'journals.plos.org' && /^\/[^/]+\/article(?:\/file)?\/?$/.test(u.pathname) &&
      !/^10\.1371\/journal\.[a-z]+\.\d+$/i.test(u.searchParams.get('id') || '');
  } catch { return false; }
}
const normalizedTitle = value => String(value || '').replace(/<[^>]*>/g, '').replace(/&amp;/gi, '&').replace(/\s+/g,' ').trim().toLowerCase();

export function limpiarUrl(value) {
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol) || urlPublicacionAmbigua(url.href)) return '';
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
  const plosDoi = url && new URL(url).hostname === 'journals.plos.org' ? new URL(url).searchParams.get('id') : '';
  const doi = String(item.doi || plosDoi || url.match(/\/(?:doi\/(?:abs\/|full\/|pdf\/)?)(10\.[^?#]+)/i)?.[1] ||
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
    if (normalizedTitle(previous.title) !== normalizedTitle(item.title)) {
      const { title_conflicts, ...candidate } = item;
      const conflicts = [...(previous.title_conflicts || []), ...(title_conflicts || []), candidate];
      previous.title_conflicts = [...new Map(conflicts.map(x => [JSON.stringify(x), x])).values()];
      console.warn(`::warning::Conflicto de identidad de artículo: ${previous.url} | ${previous.title} / ${item.title}`);
      continue;
    }
    if (previous.title_conflicts || item.title_conflicts) {
      previous.title_conflicts = [...new Map([...(previous.title_conflicts || []), ...(item.title_conflicts || [])].map(x => [JSON.stringify(x), x])).values()];
    }
    // A verified missing publication date can be filled from the same original title.
    if (!previous.date && !previous.published && item.date && item.published) {
      previous.date = item.date;
      previous.published = item.published;
      if (item.date_source) previous.date_source = item.date_source;
    }
    if (!previous.publication_type && item.publication_type) previous.publication_type = item.publication_type;
    // Only keep aliases when there is real provenance beyond the canonical URL.
    const aliases = [...new Set([previous.url, ...(previous.source_urls || []), item.url, ...(item.source_urls || [])].filter(Boolean))];
    if (aliases.length > 1 || previous.source_urls || item.source_urls) previous.source_urls = aliases;
    if (normalizedTitle(previous.title) === normalizedTitle(item.title) && (!previous.title_es || previous.title_es === previous.title) && item.title_es && item.title_es !== item.title) {
      previous.title_es = item.title_es;
    }
  }
  return result;
}
