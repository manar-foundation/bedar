import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { canRead, selectPublic } from '../lib/supabase-rest.js';
import { NOINDEX_CONTENT, isNoindexPath } from '../src/content/noindex-paths.js';
import { canonicalOrigin, requestOrigin, siteOrigin } from '../lib/site-url.js';
import { injectIntoShell } from '../lib/head-injection.js';
import { injectPageMeta, resolvePage } from '../lib/page-meta.js';
import { mergeSettings } from '../src/utils/merge-settings.js';

/* ================================================================
   THE DOCUMENT — every HTML route is served from here.

   WHY A FUNCTION AND NOT THE STATIC SHELL
   ----------------------------------------------------------------
   Search Console's "HTML tag" verification is performed by a fetcher
   that reads the raw response and does not execute JavaScript. The
   site is a React SPA, so a `<meta name="google-site-verification">`
   written by `SiteIntegrations` after mount is correct in every
   inspector and invisible to the one client that has to see it. The
   property could never be verified that way.

   The same applies, more weakly, to the Organization JSON-LD and to
   anything an administrator pastes into the custom-code fields: they
   work when JavaScript runs, and every audit tool that reads source
   reports them missing.

   So the shell is served through here, and the values are written in
   before the response leaves the server. They still come from
   `site_settings` — the dashboard is still the only place any of it
   is edited (client notes §5, §6). Only the TIMING changed.

   AND THE PAGE'S OWN IDENTITY
   ----------------------------------------------------------------
   Title, description, canonical, share card, noindex, dashboard
   redirects and the 404 status are decided per URL in
   `lib/page-meta.js`, for the same reason: WhatsApp, Facebook and
   LinkedIn read this response and nothing after it.

   THE BROWSER STILL DOES ITS HALF
   ----------------------------------------------------------------
   This is not server rendering of the app — it is head injection.
   `SiteIntegrations` and `SiteSchema` still run, and they now find
   the server's markers (`data-bedar-gtm`, `data-bedar-injected`,
   `data-bedar-code`, the schema's `id`, and the `bedar-injected-code`
   state block) and ADOPT what is already there instead of adding a
   second copy. That is what keeps an administrator's analytics
   snippet from firing twice, and it is why the markers in
   `lib/head-injection.js` are not decoration.

   IT MUST NOT BE ABLE TO FAIL
   ----------------------------------------------------------------
   This handler serves the whole site. A database that is slow,
   unreachable or misconfigured must cost the visitor the injected
   tags and nothing else — so every read is wrapped, and the shell is
   returned unmodified rather than a 500. The only unrecoverable case
   is not being able to fetch the shell at all, which cannot happen
   on a deployment the build produced.

   ROUTING. `vercel.json` rewrites every non-asset, non-API path here
   and the build emits the shell as `shell.html` rather than
   `index.html` — a file named `index.html` is matched by the
   platform's filesystem check BEFORE rewrites are considered, so `/`
   would bypass this function entirely and the homepage is precisely
   the page Search Console fetches.
   ================================================================ */

// Short shared cache so an edit in the dashboard shows up quickly, with
// a long stale window so no visitor waits on a cold function or a slow
// read. The browser is told not to hold its own copy — the CDN is the
// cache here, and a returning visitor should get the current tags.
const CACHE_NORMAL = 'public, max-age=0, s-maxage=60, stale-while-revalidate=86400';
const CACHE_SHORT = 'public, max-age=0, s-maxage=10';

/** The built shell, cached for the life of the warm instance. */
let shellCache = null;

/**
 * Candidate locations of `shell.html` on the function's own disk.
 *
 * `vercel.json` ships it with this function via `includeFiles`, which
 * is what makes the common path a file read and not a network call.
 * A page that cannot render because an HTTP fetch failed is a page
 * that had no business making one.
 */
function shellFromDisk() {
  const candidates = [
    path.join(process.cwd(), 'dist', 'shell.html'),
    path.join(process.cwd(), 'shell.html'),
    fileURLToPath(new URL('../dist/shell.html', import.meta.url)),
  ];
  for (const file of candidates) {
    try {
      const html = fs.readFileSync(file, 'utf8');
      if (html.includes('</head>')) return html;
    } catch {
      /* try the next candidate */
    }
  }
  return null;
}

/**
 * The built shell.
 *
 * Disk first, then the deployment's own host. The ORDER and the
 * choice of host are both the fix for the outage this caused:
 * the previous version fetched from `siteOrigin()`, which prefers
 * `SITE_URL`/`VITE_SITE_URL` — `https://bedar.org`, a domain not yet
 * pointed at the deployment. Every request went looking for the shell
 * on a host that answers 404, and every page returned 500.
 *
 * The configured origin is kept as the LAST resort rather than
 * dropped, for the reverse case: a deployment reached through a proxy
 * that rewrites the host beyond recognition.
 */
async function loadShell(req) {
  if (shellCache) return shellCache;

  const onDisk = shellFromDisk();
  if (onDisk) {
    shellCache = onDisk;
    return onDisk;
  }

  const origins = [requestOrigin(req), siteOrigin(req)].filter(Boolean);
  for (const origin of origins) {
    for (const file of ['/shell.html', '/index.html']) {
      try {
        const res = await fetch(`${origin}${file}`);
        if (!res.ok) continue;
        const html = await res.text();
        if (!html.includes('</head>')) continue;
        shellCache = html;
        return html;
      } catch {
        /* try the next candidate */
      }
    }
  }
  return null;
}

/** The public settings blobs, keyed as in `site_settings`. */
async function loadSettings() {
  if (!canRead()) return null;
  const rows = await selectPublic('site_settings?is_public=is.true&select=key,value');
  const out = {};
  for (const row of rows ?? []) out[row.key] = row.value;
  return out;
}

/**
 * The bundled logo's built URL, which the schema needs as its
 * fallback and only the build knows — the filename is fingerprinted
 * and changes on every deploy, so it cannot live in the database.
 * The build writes it into the shell; see the plugin in
 * `vite.config.js`.
 */
function logoFromShell(html) {
  const match = html.match(/<meta\s+name="bedar-logo"\s+content="([^"]+)"/i);
  return match ? match[1] : '';
}

/**
 * The dashboard is not the site.
 *
 * `SiteIntegrations` is mounted on `PublicLayout` and deliberately
 * not on the admin shell: loading the container there files an
 * editor's afternoon of content edits as site traffic and skews
 * every report it feeds. Injecting from the server would reintroduce
 * exactly that, on every dashboard page load, so `/admin` gets the
 * shell untouched — no tag manager, no custom code, no publisher
 * schema on a screen no crawler should be reading anyway.
 */
function isDashboard(pathname) {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

/**
 * `<meta name="robots">` for a route held back in code.
 *
 * The normal path writes this through `injectPageMeta`, together with
 * the dashboard's own hide-from-search switch. This is the fallback
 * for when that path fails: an unreachable database costs the page its
 * share card for one request — it must never cost a held-back page its
 * noindex and quietly put it in the index.
 */
function injectRobots(html, pathname) {
  if (!isNoindexPath(pathname)) return html;
  const tag = `<meta name="robots" content="${NOINDEX_CONTENT}" data-bedar-injected="robots">`;
  return html.replace('</head>', `  ${tag}\n  </head>`);
}

/** Resolve the URL, or `null` when even that failed. */
async function resolve(req, pathname, settings) {
  if (!canRead()) return null;
  try {
    // Without the settings row the canonical host is unknown, and a
    // wrong canonical is worse than none.
    const origin = settings ? canonicalOrigin(req, settings.organization) : '';
    return await resolvePage(pathname, { origin });
  } catch (err) {
    console.error('document: could not resolve', pathname, '—', err.message);
    return null;
  }
}

/**
 * A dashboard redirect's `Location`, percent-encoded (Arabic slugs are
 * legal, header bytes are not) and carrying the visitor's own query
 * string, so campaign links keep their UTM tags.
 */
function redirectTarget(to, search) {
  const url = new URL(to, 'https://internal.invalid');
  for (const [key, value] of new URLSearchParams(search)) {
    if (!url.searchParams.has(key)) url.searchParams.append(key, value);
  }
  return to.startsWith('/') ? `${url.pathname}${url.search}${url.hash}` : url.href;
}

export default async function handler(req, res) {
  const origin = siteOrigin(req);
  const shell = await loadShell(req);

  if (!shell) {
    console.error(
      'document: the built shell could not be loaded from disk or from',
      requestOrigin(req),
    );
    res.setHeader('content-type', 'text/plain; charset=utf-8');
    return res.status(500).send('Site shell unavailable\n');
  }

  const { pathname, search } = (() => {
    try {
      return new URL(req.url, origin);
    } catch {
      return { pathname: '/', search: '' };
    }
  })();

  res.setHeader('content-type', 'text/html; charset=utf-8');

  if (isDashboard(pathname)) {
    res.setHeader('cache-control', CACHE_NORMAL);
    return res.status(200).send(shell);
  }

  const stored = await loadSettings().catch((err) => {
    console.error('document: settings could not be read —', err.message);
    return null;
  });
  const page = await resolve(req, pathname, stored);

  if (page?.redirect) {
    res.setHeader('cache-control', CACHE_SHORT);
    res.setHeader('location', redirectTarget(page.redirect.to, search));
    return res.status(page.redirect.status).send('');
  }

  let html = shell;
  try {
    const settings = mergeSettings(stored);
    html = page
      ? injectPageMeta(html, page.meta, {
          siteName: settings.legalName || settings.name || '',
        })
      : injectRobots(html, pathname);
    html = injectIntoShell(html, settings, {
      origin,
      fallbackLogo: logoFromShell(shell),
    });
  } catch (err) {
    // The page still works: the browser half injects everything from
    // the same settings a moment later. What is lost is only what a
    // non-executing fetcher would have seen.
    console.error('document: serving the shell without injection —', err.message);
    html = injectRobots(shell, pathname);
  }

  // A page published a moment ago must not keep answering 404 from the
  // CDN, and a response built without the database must not outlive the
  // outage. Everything else gets the long stale window.
  const settled = stored && page && !page.degraded && page.status === 200;
  res.setHeader('cache-control', settled ? CACHE_NORMAL : CACHE_SHORT);
  return res.status(page?.status ?? 200).send(html);
}
