import {
  about,
  blogPage,
  contact,
  home,
  newsPage,
  notFound,
  programsPage,
  servicesPage,
  socialEntrepreneurship,
} from '../src/content/pages.js';
import { NOINDEX_CONTENT, isNoindexPath } from '../src/content/noindex-paths.js';
import { BUILT_PAGE_SLUGS, publicPath } from '../src/content/route-aliases.js';
import { ususSyria, ususSyriaThankYou } from '../src/content/usus-syria.js';
import { attr } from './head-injection.js';
import { selectPublic, storageUrl } from './supabase-rest.js';

/* ================================================================
   WHAT IS THIS URL? — title, description, share card, canonical,
   robots and HTTP status for one path, decided on the server.

   The site is a SPA, so every URL used to leave the server as the
   same document: one title, one description, no share image, and a
   200 even for an address that does not exist. Browsers and Googlebot
   recover from that by running JavaScript; WhatsApp, Facebook,
   LinkedIn and X do not, and a 200 on a missing page cannot be
   corrected later at all.

   SAME SOURCES AS THE BROWSER. Titles and descriptions resolve the
   way `useSeo` resolves them on each page — the dashboard's SEO
   fields first, then the seed in `src/content/` — so the title does
   not change when React mounts. Change one side, change the other.

   ADDING A ROUTE to `routes.jsx` means adding it to `STATIC_PAGES`
   below. A route missing from here still renders, but answers 404.
   ================================================================ */

const SITE_SUFFIX = 'منصة بدار للريادة المجتمعية';

/** Every fixed public route, with the seed SEO the page renders. */
const STATIC_PAGES = {
  '/': home.seo,
  '/about': about.seo,
  '/social-entrepreneurship': socialEntrepreneurship.seo,
  '/programs': programsPage.seo,
  '/services': servicesPage.seo,
  '/blog': blogPage.seo,
  '/news': newsPage.seo,
  '/contact-us': contact.seo,
  '/osos': ususSyria.seo,
  '/osos/thank-you': ususSyriaThankYou.seo,
};

/** URL segment → `collection_items.collection`. */
const COLLECTIONS = { blog: 'articles', news: 'news', programs: 'programs' };

const MEDIA = '(bucket,path,mime_type,width,height,alt_text)';

const text = (value) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim() : '');

/** Decoded, without a trailing slash. Malformed escapes stay as is. */
export function normalisePath(pathname) {
  let value = pathname || '/';
  try {
    value = decodeURIComponent(value);
  } catch {
    /* keep the raw path — it will not match anything */
  }
  return value.length > 1 ? value.replace(/\/+$/, '') || '/' : '/';
}

/** The collection and slug a path points at, or `null`. */
function itemRef(path) {
  if (BUILT_PAGE_SLUGS[path]) return BUILT_PAGE_SLUGS[path];
  const match = path.match(/^\/(blog|news|programs)\/([^/]+)$/);
  return match ? { collection: COLLECTIONS[match[1]], slug: match[2] } : null;
}

const readPages = () =>
  selectPublic(
    'pages?state=eq.published&select=path,seo_title,seo_description,canonical_url,' +
      `is_hidden_from_search,og:media!og_image_id${MEDIA}`,
  );

const readItem = ({ collection, slug }) =>
  selectPublic(
    `collection_items?state=eq.published&collection=eq.${collection}` +
      `&slug=eq.${encodeURIComponent(slug)}` +
      '&select=title,excerpt,seo_title,seo_description,canonical_url,is_hidden_from_search,' +
      `published_at,updated_at,cover:media!cover_media_id${MEDIA},og:media!og_image_id${MEDIA}` +
      '&limit=1',
  );

const readRedirect = (path) =>
  selectPublic(
    `redirects?is_enabled=is.true&from_path=eq.${encodeURIComponent(path)}` +
      '&select=to_path,status_code,source&limit=1',
  );

/** No social network renders an SVG share image. */
function shareImage(...candidates) {
  const media = candidates.find((row) => row?.path && row.mime_type !== 'image/svg+xml');
  if (!media) return null;
  return {
    url: storageUrl(media),
    type: media.mime_type ?? '',
    width: media.width,
    height: media.height,
    alt: text(media.alt_text),
  };
}

/** The dashboard's canonical field: a full URL or a path. Else ''. */
function customCanonical(value, origin) {
  const raw = text(value);
  if (/^https?:\/\//i.test(raw)) return raw;
  return raw.startsWith('/') && origin ? `${origin}${raw}` : '';
}

/**
 * Resolve one public path.
 *
 * Returns `{ redirect }`, or `{ status, meta }`.
 *
 * A failed read NEVER produces a 404 or a redirect: "the database did
 * not answer" and "this page does not exist" must not look the same
 * to a crawler, which would drop the page. `degraded` marks that case
 * so the caller can keep it out of the long cache.
 *
 * @param origin canonical origin, or '' when it could not be read —
 *               in which case no canonical is claimed at all.
 */
export async function resolvePage(rawPath, { origin = '' } = {}) {
  const path = normalisePath(rawPath);
  const ref = itemRef(path);
  const isStatic = Object.hasOwn(STATIC_PAGES, path);

  const [pagesRead, itemRead, redirectRead] = await Promise.allSettled([
    readPages(),
    ref ? readItem(ref) : null,
    readRedirect(path),
  ]);
  const degraded = [pagesRead, itemRead, redirectRead].some((r) => r.status === 'rejected');

  const pages = pagesRead.value ?? [];
  const page = pages.find((row) => normalisePath(row.path) === path);
  const item = itemRead.value?.[0];
  const siteImage = pages.find((row) => row.path === '/')?.og;

  const itemUnknown = ref && itemRead.status === 'rejected';

  // A redirect an administrator typed always applies. One recorded by
  // the rename trigger applies only while nothing lives at the old
  // address — otherwise reusing a slug would hide the new article.
  const redirect = redirectRead.value?.[0];
  const vacant = !isStatic && !item && !itemUnknown;
  if (
    redirect?.to_path &&
    normalisePath(redirect.to_path) !== path &&
    (vacant || redirect.source === 'manual')
  ) {
    return {
      redirect: { to: redirect.to_path, status: redirect.status_code === 302 ? 302 : 301 },
    };
  }

  if (vacant) {
    return { status: 404, degraded, meta: { title: notFound.seo.title } };
  }

  const seed = STATIC_PAGES[path];
  // `/osos` takes its words from `content/usus-syria.js`, as the page
  // does; its row contributes only the search and share switches.
  const words = isStatic ? page : item;
  const row = page ?? item;
  const title =
    text(words?.seo_title) || seed?.title || (item ? `${item.title} | ${SITE_SUFFIX}` : '');
  const description =
    text(words?.seo_description) || seed?.description || text(item?.excerpt) || '';

  const noindex = isNoindexPath(path) || row?.is_hidden_from_search === true;
  const own = origin ? `${origin}${encodeURI(path)}` : '';
  const url = customCanonical(row?.canonical_url, origin) || own;

  return {
    status: 200,
    degraded,
    meta: {
      title,
      description,
      noindex,
      // A page asking not to be indexed has no canonical to declare.
      canonical: noindex ? '' : url,
      url,
      image: shareImage(row?.og, item?.cover, siteImage),
      article: Boolean(item) && !isStatic && !path.startsWith('/programs/'),
      publishedAt: item?.published_at ?? '',
    },
  };
}

/** Should this row be in the sitemap under its own address? */
export function isSelfCanonical(row, origin) {
  const custom = customCanonical(row.canonical_url, origin);
  if (!custom) return true;
  const strip = (value) => value.replace(/\/+$/, '');
  return strip(custom) === strip(`${origin}${publicPath(row.path)}`);
}

/**
 * Write the resolved tags into the built shell.
 *
 * Replacements are functions, never strings: a `$&` in an editor's
 * title is text, not a replacement pattern.
 */
export function injectPageMeta(html, meta, { siteName = '' } = {}) {
  let out = html;
  const { title, description, image } = meta;

  if (title) out = out.replace(/<title>[^<]*<\/title>/i, () => `<title>${attr(title)}</title>`);
  if (description) {
    out = out.replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      () => `<meta name="description" content="${attr(description)}" />`,
    );
  }

  const tags = [];
  const property = (name, value) => {
    if (value) tags.push(`<meta property="${name}" content="${attr(value)}">`);
  };

  if (meta.noindex) {
    tags.push(`<meta name="robots" content="${NOINDEX_CONTENT}" data-bedar-injected="robots">`);
  }
  if (meta.canonical) tags.push(`<link rel="canonical" href="${attr(meta.canonical)}">`);

  // Only a page that exists gets a share card.
  if (meta.url) {
    property('og:type', meta.article ? 'article' : 'website');
    property('og:site_name', siteName);
    property('og:locale', 'ar_AR');
    property('og:title', title);
    property('og:description', description);
    property('og:url', meta.url);
    if (image) {
      property('og:image', image.url);
      property('og:image:type', image.type);
      property('og:image:width', image.width);
      property('og:image:height', image.height);
      property('og:image:alt', image.alt);
    }
    if (meta.article) property('article:published_time', meta.publishedAt);
    tags.push(
      `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
    );
  }

  if (!tags.length) return out;
  return out.replace('</head>', () => `  ${tags.join('\n    ')}\n  </head>`);
}
