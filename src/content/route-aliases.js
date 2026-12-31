/* ================================================================
   OLD ADDRESS → REAL ADDRESS, for pages that moved in code.

   أُسُس سورية is served at `/osos`, but its `collection_items` row
   still carries `/programs/usus-syria` — the row only feeds the card
   in the /programs listing. Anything that turns a stored path into a
   public URL has to go through this map, or it publishes an address
   that redirects.

   The visitor-facing redirects themselves live in `vercel.json`
   (crawlers) and `routes.jsx` (in-app navigation). Add a line in all
   three when a built page moves.

   Pure: no aliases, no `import.meta.env` — `api/` imports it too.
   ================================================================ */

export const ROUTE_ALIASES = {
  '/programs/usus-syria': '/osos',
  '/programs/osos': '/osos',
};

/** Built pages that are described by a `collection_items` row. */
export const BUILT_PAGE_SLUGS = {
  '/osos': { collection: 'programs', slug: 'usus-syria' },
};

/**
 * The public address of a stored path: legacy singular `/program/`
 * made plural, moved pages resolved, no trailing slash.
 */
export function publicPath(path) {
  const value = String(path ?? '').trim();
  if (!value.startsWith('/')) return '';
  const plural = value.replace(/^\/program\//, '/programs/');
  const clean = plural.length > 1 ? plural.replace(/\/+$/, '') || '/' : '/';
  return ROUTE_ALIASES[clean] ?? clean;
}
