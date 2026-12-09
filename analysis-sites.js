/**
 * Analysis Sites - the one list of websites every page reads.
 * -----------------------------------------------------------------------------
 * Add or delete websites in sites.html. Nothing else needs editing.
 *
 * Where the list comes from (newest wins):
 *   1. analysis-sites-data.js   built by build-seo.js (published, public)
 *   2. this browser's saved list (what you just changed in sites.html)
 *   3. the 3 built-in sites below (fallback)
 *
 * Also holds the SEO / GEO builders (meta tags, JSON-LD) so sites.html and
 * build-seo.js produce identical output.  Works in the browser and in Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(root, true);
  else root.AnalysisSites = factory(root, false);
})(typeof self !== 'undefined' ? self : this, function (root, NODE) {
  'use strict';

  var LOCAL_KEY = 'an_sites_v1';
  var SB_KEY = 'an_sites_sb';
  var TOKEN_KEY = 'an_sites_token';
  var RESERVED = ['online'];

  var DEFAULT_OWNER = {
    name: 'ansh4013',
    type: 'Person',
    baseUrl: 'https://ansh4013.github.io/dashboard/',
    sameAs: ['https://github.com/ansh4013'],
    language: 'en'
  };

  var DEFAULTS = [
    {
      id: 'nexora', name: 'Nexora AI', url: 'https://ansh4013.github.io/aichatbot-/',
      tagline: 'The next era of digital intelligence',
      description: 'Nexora AI is a futuristic artificial intelligence platform designed to help people think beyond, create beyond and explore the next era of digital intelligence.',
      keywords: ['AI assistant', 'creative intelligence', 'problem solving', 'future technology', 'next generation AI'],
      category: 'Artificial intelligence', schemaType: 'WebApplication', language: 'en',
      location: { country: '', region: '', city: '', lat: '', lng: '', geoRegion: '' },
      areaServed: 'Worldwide', image: '', faq: [], sameAs: [], alternates: [], hub: false, active: true
    },
    {
      id: 'discipline', name: 'Discipline', url: 'https://ansh4013.github.io/dashboard/discipline.html',
      tagline: 'Consistency, focus and habits',
      description: 'A platform dedicated to consistency, self-improvement, focus and the habits that shape extraordinary futures.',
      keywords: ['discipline', 'habits', 'focus', 'self improvement', 'consistency'],
      category: 'Productivity', schemaType: 'WebSite', language: 'en',
      location: { country: '', region: '', city: '', lat: '', lng: '', geoRegion: '' },
      areaServed: 'Worldwide', image: '', faq: [], sameAs: [], alternates: [], hub: false, active: true
    },
    {
      id: 'dashboard', name: 'Main Dashboard', url: 'https://ansh4013.github.io/dashboard/',
      tagline: 'Your websites in one place',
      description: 'A personal dashboard that links to every website, tracks live visitors and ranks each site automatically.',
      keywords: ['dashboard', 'website analytics', 'site ranking', 'portfolio'],
      category: 'Analytics', schemaType: 'WebSite', language: 'en',
      location: { country: '', region: '', city: '', lat: '', lng: '', geoRegion: '' },
      areaServed: 'Worldwide', image: '', faq: [], sameAs: [], alternates: [], hub: true, active: true
    }
  ];

  /* ------------------------------ helpers ------------------------------ */
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function slug(s) {
    return String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24);
  }
  function csv(v) {
    if (Array.isArray(v)) return v.map(function (x) { return String(x).trim(); }).filter(Boolean);
    return String(v || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function jsonSafe(o) { return JSON.stringify(o, null, 2).replace(/</g, '\\u003c'); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function normUrl(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    return u;
  }

  function normalize(s) {
    var loc = s.location || {};
    var out = {
      id: slug(s.id || s.name),
      name: String(s.name || '').trim(),
      url: normUrl(s.url),
      tagline: String(s.tagline || '').trim(),
      description: String(s.description || '').trim(),
      keywords: csv(s.keywords),
      category: String(s.category || '').trim(),
      schemaType: ['WebSite', 'WebApplication', 'SoftwareApplication'].indexOf(s.schemaType) >= 0 ? s.schemaType : 'WebSite',
      language: String(s.language || 'en').trim() || 'en',
      location: {
        country: String(loc.country || '').trim().toUpperCase(),
        region: String(loc.region || '').trim(),
        city: String(loc.city || '').trim(),
        lat: loc.lat === '' || loc.lat == null ? '' : Number(loc.lat),
        lng: loc.lng === '' || loc.lng == null ? '' : Number(loc.lng),
        geoRegion: String(loc.geoRegion || '').trim().toUpperCase()
      },
      areaServed: String(s.areaServed || '').trim(),
      image: normUrl(s.image),
      faq: (Array.isArray(s.faq) ? s.faq : []).filter(function (f) { return f && f.q && f.a; }).map(function (f) { return { q: String(f.q).trim(), a: String(f.a).trim() }; }),
      sameAs: csv(s.sameAs),
      alternates: (Array.isArray(s.alternates) ? s.alternates : []).filter(function (a) { return a && a.lang && a.url; }).map(function (a) { return { lang: String(a.lang).trim(), url: normUrl(a.url) }; }),
      hub: !!s.hub,
      active: s.active !== false,
      updated: s.updated || ''
    };
    if (isNaN(out.location.lat)) out.location.lat = '';
    if (isNaN(out.location.lng)) out.location.lng = '';
    out.key = 'ansh4013_' + out.id + '_views';
    return out;
  }

  function validate(s, others) {
    var e = [], n = normalize(s);
    if (!n.name) e.push('Name is required.');
    if (!n.id) e.push('Could not make an ID from that name.');
    if (RESERVED.indexOf(n.id) >= 0) e.push('"' + n.id + '" is a reserved ID.');
    if (!/^https?:\/\/[^\s/]+\.[^\s/]+/.test(n.url) && !/^https?:\/\/localhost/.test(n.url)) e.push('Enter a full website address, like https://example.com');
    (others || []).forEach(function (o) { if (o.id === n.id) e.push('A site with the ID "' + n.id + '" already exists.'); });
    if (n.location.lat !== '' && (n.location.lat < -90 || n.location.lat > 90)) e.push('Latitude must be between -90 and 90.');
    if (n.location.lng !== '' && (n.location.lng < -180 || n.location.lng > 180)) e.push('Longitude must be between -180 and 180.');
    return e;
  }

  /* ------------------------------ storage ------------------------------ */
  function fileData() {
    try {
      var d = NODE ? require('./analysis-sites-data.js') : root.ANALYSIS_SITES_DATA;
      return d && Array.isArray(d.sites) && d.sites.length ? d : null;
    } catch (e) { return null; }
  }
  function localData() {
    if (NODE) return null;
    try {
      var d = JSON.parse(root.localStorage.getItem(LOCAL_KEY) || 'null');
      return d && Array.isArray(d.sites) && d.sites.length ? d : null;
    } catch (e) { return null; }
  }
  function load() {
    var f = fileData(), l = localData(), pick = null;
    if (f && l) pick = (l.rev || 0) > (f.rev || 0) ? l : f; else pick = f || l;
    if (!pick) pick = { rev: 0, owner: DEFAULT_OWNER, sites: DEFAULTS };
    return {
      rev: pick.rev || 0,
      owner: Object.assign({}, DEFAULT_OWNER, pick.owner || {}),
      sites: pick.sites.map(normalize)
    };
  }
  function saveLocal(sites, owner) {
    var cur = load();
    var data = { rev: Date.now(), owner: owner || cur.owner, sites: sites.map(normalize) };
    if (!NODE) { try { root.localStorage.setItem(LOCAL_KEY, JSON.stringify(data)); } catch (e) { /* storage full or blocked */ } }
    return data;
  }
  function resetLocal() { if (!NODE) { try { root.localStorage.removeItem(LOCAL_KEY); } catch (e) { /* ignore */ } } }

  /* ------------------------------ config feed ------------------------------ */
  function all() { return load().sites; }
  function active() { return all().filter(function (s) { return s.active; }); }
  function sites() {
    return active().map(function (s) { return { id: s.id, name: s.name, key: s.key, url: s.url }; });
  }
  function links() {
    var list = active(), out = [];
    list.filter(function (s) { return s.hub; }).forEach(function (hub) {
      list.forEach(function (t) { if (t.id !== hub.id) out.push({ from: hub.id, to: t.id }); });
    });
    return out;
  }
  function owner() { return load().owner; }
  function byId(id) { return all().filter(function (s) { return s.id === id; })[0] || null; }
  function pickSiteId(preferred) {
    var l = active();
    return l.some(function (s) { return s.id === preferred; }) ? preferred : (l[0] ? l[0].id : '');
  }

  /* ------------------------------ SEO / GEO ------------------------------ */
  function pageTitle(s) {
    var t = s.tagline ? s.name + ' \u2013 ' + s.tagline : s.name;
    return t.length > 62 ? t.slice(0, 59).replace(/\s+\S*$/, '') + '\u2026' : t;
  }
  function metaDescription(s) {
    var d = s.description || (s.name + (s.tagline ? ' \u2013 ' + s.tagline : ''));
    return d.length > 160 ? d.slice(0, 157).replace(/\s+\S*$/, '') + '\u2026' : d;
  }
  function placeOf(s) {
    var l = s.location, has = l.country || l.region || l.city || l.lat !== '' || l.lng !== '';
    if (!has) return null;
    var p = { '@type': 'Place' };
    var nm = [l.city, l.region, l.country].filter(Boolean).join(', ');
    if (nm) p.name = nm;
    if (l.city || l.region || l.country) {
      p.address = { '@type': 'PostalAddress' };
      if (l.city) p.address.addressLocality = l.city;
      if (l.region) p.address.addressRegion = l.region;
      if (l.country) p.address.addressCountry = l.country;
    }
    if (l.lat !== '' && l.lng !== '') p.geo = { '@type': 'GeoCoordinates', latitude: l.lat, longitude: l.lng };
    return p;
  }
  function jsonLd(s, own, pageUrl) {
    own = own || DEFAULT_OWNER;
    var ownerId = (own.baseUrl || s.url) + '#owner';
    var siteId = s.url + '#site';
    var graph = [];
    var o = { '@type': own.type === 'Organization' ? 'Organization' : 'Person', '@id': ownerId, name: own.name, url: own.baseUrl };
    if (own.sameAs && own.sameAs.length) o.sameAs = own.sameAs;
    graph.push(o);
    var w = {
      '@type': s.schemaType, '@id': siteId, name: s.name, url: s.url,
      description: s.description || undefined, inLanguage: s.language,
      publisher: { '@id': ownerId }
    };
    if (s.keywords.length) w.keywords = s.keywords.join(', ');
    if (s.image) w.image = s.image;
    if (s.sameAs.length) w.sameAs = s.sameAs;
    if (s.schemaType !== 'WebSite') { w.applicationCategory = s.category || 'WebApplication'; w.operatingSystem = 'Any'; }
    else if (s.category) w.about = s.category;
    var place = placeOf(s);
    if (place) w.contentLocation = place;
    if (s.areaServed) w.areaServed = s.areaServed;
    graph.push(w);
    if (pageUrl) {
      graph.push({ '@type': 'WebPage', '@id': pageUrl + '#page', url: pageUrl, name: pageTitle(s), description: metaDescription(s), inLanguage: s.language, isPartOf: { '@id': siteId }, about: { '@id': siteId } });
    }
    if (s.faq.length) {
      graph.push({ '@type': 'FAQPage', mainEntity: s.faq.map(function (f) { return { '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }; }) });
    }
    return { '@context': 'https://schema.org', '@graph': graph };
  }
  function headTags(s, own, opts) {
    opts = opts || {};
    var url = opts.canonical || s.url, h = [], l = s.location;
    h.push('<title>' + esc(pageTitle(s)) + '</title>');
    h.push('<meta name="description" content="' + esc(metaDescription(s)) + '">');
    if (s.keywords.length) h.push('<meta name="keywords" content="' + esc(s.keywords.join(', ')) + '">');
    h.push('<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">');
    h.push('<link rel="canonical" href="' + esc(url) + '">');
    h.push('<link rel="alternate" hreflang="' + esc(s.language) + '" href="' + esc(url) + '">');
    s.alternates.forEach(function (a) { h.push('<link rel="alternate" hreflang="' + esc(a.lang) + '" href="' + esc(a.url) + '">'); });
    h.push('<link rel="alternate" hreflang="x-default" href="' + esc(url) + '">');
    h.push('<meta property="og:type" content="website">');
    h.push('<meta property="og:site_name" content="' + esc(s.name) + '">');
    h.push('<meta property="og:title" content="' + esc(pageTitle(s)) + '">');
    h.push('<meta property="og:description" content="' + esc(metaDescription(s)) + '">');
    h.push('<meta property="og:url" content="' + esc(url) + '">');
    if (/^[a-z]{2}-[A-Za-z]{2}$/.test(s.language)) h.push('<meta property="og:locale" content="' + esc(s.language.replace('-', '_')) + '">');
    if (s.image) h.push('<meta property="og:image" content="' + esc(s.image) + '">');
    h.push('<meta name="twitter:card" content="' + (s.image ? 'summary_large_image' : 'summary') + '">');
    h.push('<meta name="twitter:title" content="' + esc(pageTitle(s)) + '">');
    h.push('<meta name="twitter:description" content="' + esc(metaDescription(s)) + '">');
    if (s.image) h.push('<meta name="twitter:image" content="' + esc(s.image) + '">');
    if (l.geoRegion) h.push('<meta name="geo.region" content="' + esc(l.geoRegion) + '">');
    if (l.city) h.push('<meta name="geo.placename" content="' + esc(l.city) + '">');
    if (l.lat !== '' && l.lng !== '') {
      h.push('<meta name="geo.position" content="' + l.lat + ';' + l.lng + '">');
      h.push('<meta name="ICBM" content="' + l.lat + ', ' + l.lng + '">');
    }
    h.push('<script type="application/ld+json">\n' + jsonSafe(jsonLd(s, own, opts.pageUrl)) + '\n</script>');
    return h.join('\n');
  }
  function trackerSnippet(s, base) {
    return '<script src="' + (base || 'https://ansh4013.github.io/dashboard/') + 'tracker.js" data-site="' + s.id + '" async></' + 'script>';
  }
  /** Checklist used by sites.html and the build log. Each item: [ok, label, hint, points] */
  function seoChecks(s) {
    var t = pageTitle(s), d = s.description || '', c = [];
    c.push([t.length >= 20 && t.length <= 62, 'Title is 20-62 characters', 'Currently ' + t.length + '. Add or shorten the tagline.', 15]);
    c.push([d.length >= 70 && d.length <= 160, 'Description is 70-160 characters', 'Currently ' + d.length + '. Say what the site is and who it is for.', 20]);
    c.push([/^https:\/\//.test(s.url), 'Address uses https', 'Search engines prefer secure sites.', 10]);
    c.push([s.keywords.length >= 3, 'At least 3 keywords/topics', 'Use the phrases people really search for.', 10]);
    c.push([!!s.image, 'Share image set', 'Gives rich previews on social media and messengers.', 10]);
    c.push([!!(s.location.country || s.location.city || s.areaServed), 'Location / area served set', 'Helps local and geographic results.', 10]);
    c.push([s.faq.length >= 2, 'At least 2 FAQs', 'Question-and-answer content is what AI answer engines quote.', 15]);
    c.push([s.sameAs.length >= 1, 'Linked profiles (GitHub, YouTube...)', 'Helps search engines confirm who owns the site.', 10]);
    return c;
  }
  function seoScore(s) {
    return seoChecks(s).reduce(function (t, c) { return t + (c[0] ? c[3] : 0); }, 0);
  }

  /* ------------------------------ Supabase (optional) ------------------------------ */
  var remote = {
    cfg: function () {
      var c = { url: 'https://hbudhkyftxdqlwcdyotq.supabase.co', anon: '' };
      if (NODE) return { url: process.env.SUPABASE_URL || c.url, anon: process.env.SUPABASE_ANON_KEY || '' };
      try { c = Object.assign(c, JSON.parse(root.localStorage.getItem(SB_KEY) || '{}')); } catch (e) { /* ignore */ }
      return c;
    },
    setCfg: function (c) { try { root.localStorage.setItem(SB_KEY, JSON.stringify({ url: String(c.url || '').replace(/\/$/, ''), anon: String(c.anon || '').trim() })); } catch (e) { /* ignore */ } },
    token: function () { try { return root.sessionStorage.getItem(TOKEN_KEY) || ''; } catch (e) { return ''; } },
    ready: function () { var c = remote.cfg(); return !!(c.url && c.anon); },
    signedIn: function () { return !!remote.token(); },
    headers: function (write) {
      var c = remote.cfg();
      return { apikey: c.anon, Authorization: 'Bearer ' + (write && remote.token() ? remote.token() : c.anon), 'Content-Type': 'application/json' };
    },
    signIn: function (email, password) {
      var c = remote.cfg();
      return root.fetch(c.url + '/auth/v1/token?grant_type=password', { method: 'POST', headers: { apikey: c.anon, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, password: password }) })
        .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.access_token) throw new Error(j.error_description || j.msg || 'Sign-in failed'); return j; }); })
        .then(function (j) { try { root.sessionStorage.setItem(TOKEN_KEY, j.access_token); } catch (e) { /* ignore */ } return true; });
    },
    signOut: function () { try { root.sessionStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ } },
    pull: function () {
      var c = remote.cfg();
      var f = NODE ? fetch : root.fetch.bind(root);
      return f(c.url + '/rest/v1/nexora_sites?select=id,data,active,updated_at&order=created_at.asc', { headers: remote.headers(false) })
        .then(function (r) { if (!r.ok) throw new Error('Supabase said ' + r.status); return r.json(); })
        .then(function (rows) {
          return rows.map(function (r) { var d = Object.assign({}, r.data || {}); d.id = r.id; d.active = r.active !== false; d.updated = r.updated_at || d.updated; return normalize(d); });
        });
    },
    push: function (s) {
      var c = remote.cfg(), n = normalize(s), data = clone(n); delete data.key;
      return root.fetch(c.url + '/rest/v1/nexora_sites?on_conflict=id', { method: 'POST', headers: Object.assign(remote.headers(true), { Prefer: 'resolution=merge-duplicates,return=minimal' }), body: JSON.stringify([{ id: n.id, data: data, active: n.active, updated_at: new Date().toISOString() }]) })
        .then(function (r) { if (!r.ok) return r.text().then(function (t) { throw new Error(r.status === 401 || r.status === 403 ? 'Not allowed - sign in as the owner first' : 'Supabase said ' + t.slice(0, 120)); }); return true; });
    },
    del: function (id) {
      var c = remote.cfg();
      return root.fetch(c.url + '/rest/v1/nexora_sites?id=eq.' + encodeURIComponent(id), { method: 'DELETE', headers: Object.assign(remote.headers(true), { Prefer: 'return=minimal' }) })
        .then(function (r) { if (!r.ok) return r.text().then(function (t) { throw new Error(r.status === 401 || r.status === 403 ? 'Not allowed - sign in as the owner first' : 'Supabase said ' + t.slice(0, 120)); }); return true; });
    }
  };

  return {
    DEFAULTS: DEFAULTS, DEFAULT_OWNER: DEFAULT_OWNER,
    esc: esc, slug: slug, csv: csv, normalize: normalize, validate: validate,
    load: load, saveLocal: saveLocal, resetLocal: resetLocal,
    all: all, active: active, sites: sites, links: links, owner: owner, byId: byId, pickSiteId: pickSiteId,
    pageTitle: pageTitle, metaDescription: metaDescription, jsonLd: jsonLd, headTags: headTags,
    trackerSnippet: trackerSnippet, seoChecks: seoChecks, seoScore: seoScore, placeOf: placeOf,
    remote: remote
  };
});
