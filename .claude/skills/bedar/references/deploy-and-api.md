# Deployment, serverless functions, SEO injection

## Hosting

Vercel builds from GitHub `main` on every push (`npm run build` → `dist`,
Node major pinned by `.nvmrc`). Branches get preview deployments.
`vercel.json` holds: the permanent `/program/*` → `/programs/*` redirect, the
rewrites below, security headers, and immutable caching for `/assets/*`.
`netlify.toml` is a leftover from the previous host; Vercel ignores it and it does
**not** carry the rewrites below, so `/robots.txt` and `/sitemap.xml` only work on
Vercel.

**Rewrites, in order (first match wins, and function rewrites come before the SPA
fallback):**

| Path | Served by |
| --- | --- |
| `/robots.txt` | `api/robots.js` — body is a dashboard field (notes §7) |
| `/sitemap.xml` | `api/sitemap.js` — built from published rows per request (notes §8) |
| everything else except `api/` and `shell.html` | `api/html.js` — the HTML document |

Both robots and sitemap degrade to a sane default if Supabase is unreachable — a
crawler that gets an error for `robots.txt` may treat the whole site as
disallowed, so that endpoint must never be able to fail.

### Environment variables (Vercel → Settings → Environment Variables)

Set for **Production, Preview and Development**. `VITE_*` values are inlined at
build time: changing one needs a **redeploy, not a restart**, and a missing one
ships as an empty string rather than failing the build.

| Var | Purpose | If unset |
| --- | --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | public read + admin client | site runs on the `src/content/` seed |
| `VITE_SITE_URL`, `VITE_SITE_NAME` | canonical origin / name | — |
| `VITE_GTM_CONTAINER_ID` | analytics fallback (dashboard value wins) | — |
| `SUPABASE_SERVICE_ROLE_KEY` | `api/*` writes `form_submissions` | **both form endpoints 500; nothing saved** |
| `RECAPTCHA_SECRET_KEY` | server-side token check | check skipped; the skip is recorded on the row |
| `SITE_URL` | absolute origin for robots/sitemap links | `VITE_SITE_URL`, then request host |

No `VITE_` prefix on anything secret. Copy `.env.example` → `.env`; never commit
`.env`.

### Rollback

Vercel → Deployments → pick an earlier build → **Promote to Production**
(instant, no rebuild, no git). It does not fix `main`: the next merge redeploys
the broken tree, so also `git revert`.

## The document is a function (`api/html.js`)

`vercel.json` rewrites every HTML route to `api/html.js`; the Vite build emits
`dist/shell.html` (not `index.html`) and `functions["api/html.js"].includeFiles`
ships it with the function. Both halves are required:

- Search Console's HTML-tag verification reads the raw response and runs no JS, so
  a `<meta name="google-site-verification">` written by React after mount is
  invisible to it. Same for the Organization JSON-LD and anything in the custom
  code fields. The server therefore injects them.
- Vercel checks the **filesystem before rewrites**: an `index.html` at the output
  root would be served directly for `/` and the function would never run on the
  homepage. Hence `shell.html`. **Do not restore `index.html`.**

The browser then **adopts** rather than repeats: `SiteIntegrations` and
`SiteSchema` recognise the server's markers (`data-bedar-gtm`,
`data-bedar-injected`, `data-bedar-code`, the schema id) and the
`bedar-injected-code` block, which records the exact custom-code *source* used —
that is how "already on the page" is told from "edited since this HTML was
cached". Custom code is bracketed by `data-bedar-code-edge` start/end markers, so
removal must sweep everything **between** them or the next inject duplicates.
Analytics therefore runs once per page load.

`/admin` is served **uninjected** — the dashboard is not the site; loading the
container there would file an editor's afternoon as site traffic.

`utils/organization-schema.js` and `utils/merge-settings.js` are pure (no
`import.meta.env`, no asset imports) so `api/html.js` can import them from `src/`.
Server and client emit byte-identical JSON-LD — keep it that way instead of forking.

`npm run preview` serves the raw build, which has no `index.html`; open
`/shell.html` there. Real injection happens only on a deployed (or `vercel dev`)
site.

### The outage lesson (api/html.js, Aug 2026)

`api/html.js` once fetched its own shell from `siteOrigin(req)`, which prefers
`SITE_URL`/`VITE_SITE_URL`. On the deployment that was `https://bedar.org`, a
domain not yet pointed at Vercel — it answered 404, so every HTML route returned
500. Two questions had been answered with one value:

| Question | Right source |
| --- | --- |
| "What is this site called?" (sitemap `<loc>`, schema `@id`) | `siteOrigin()` — env first |
| "Where do I read my own build output?" | the function's **disk**, then `requestOrigin()` (headers only) |

**Own-asset reads come off disk, never off the canonical URL.** Use
`requestOrigin()` from `lib/site-url.js` for anything fetched back from ourselves.
**Test with a hostile `SITE_URL`** (e.g. a dead domain) — a harness whose env is
convenient made the bug invisible.

## Forms (contact + newsletter)

**Submissions are saved to the database, and that is the delivery.** The footer
newsletter and the contact form post (plain `fetch`, via
`src/services/publicForms.js`) to `api/contact.js` / `api/newsletter.js`, which:

honeypot → reCAPTCHA verified with Google → field validation → `INSERT` into
`form_submissions` → `200`.

Each step refuses on its own terms: filled honeypot → silent 200, no row; bad
token → 400; malformed body → 422; failed write → 500. **A 200 means, and only
means, the row exists.** The administrator reads submissions at
`/admin/submissions`. Shared code is in `lib/` (`form-request.js`, `recaptcha.js`,
`supabase-rest.js`, `site-url.js`, `head-injection.js`).

- A **repeat newsletter address is a success**: the partial unique index
  `form_submissions_newsletter_email_key` on `lower(email)` makes PostgREST answer
  409, which the endpoint maps to `200 {alreadySubscribed:true}`.
- **Previews refuse both forms with a 503** (`refusedOnPreview`), because every
  deployment shares the one production database.
- **Email alert, contact form only:** `lib/notify.js`, through Mailjet. Off until
  `MAILJET_API_KEY`, `MAILJET_SECRET_KEY`, `NOTIFY_FROM` and `NOTIFY_TO` are set.
  It carries a dashboard link and no visitor data, and never fails a submission.
- If the dashboard inbox is empty, check `SUPABASE_SERVICE_ROLE_KEY` first.
- Each form fires a dashboard-named analytics event on confirmed success
  (`integrations.formEvents.*` → `utils/analytics.js`).

### reCAPTCHA

Site key + version are dashboard settings (`/admin/integrations`); the secret is
`RECAPTCHA_SECRET_KEY`. **`captcha.version` and `captcha.siteKey` must change
together** — a key is issued for exactly one mode, and flipping the version alone
renders `Invalid key type` and makes both forms unsubmittable. The code supports
v2 checkbox, v2 invisible and v3. The stored key pair is currently **v2
invisible**; the site's design wants the visible checkbox, which needs a *new* key
pair from the reCAPTCHA admin console (site key → dashboard, matching secret →
Vercel env). With the secret set and the site key blank, no token is minted and
every submission 400s. The footer uses Google's compact widget (164px) because its
column is ~206px.

## `vercel dev`

Plain `npm run dev` serves no `api/` functions: form fetches 404 and
`/robots.txt` / `/sitemap.xml` do not resolve. Use `vercel dev` — or the harness in
`verification.md` — to exercise them.

## SEO: what lives where

Per-page title/description: `useSeo` (client) + `api/html.js` (server).
Organisation JSON-LD: edited in إعدادات SEO, emitted by `api/html.js` and
`SiteSchema`. Redirects: dashboard table + the 301 trigger. noindex for built
pages: `content/noindex-paths.js` (see `content-and-pages.md`). Packages:
`npm audit` was clean on 2026-12-31. Use plain `npm audit fix`, never `--force`
(it can downgrade).

## Checks on GitHub

`.github/workflows/checks.yml` runs lint, tests (`npm test`, files in `tests/`),
the build and the no-Supabase-in-the-shell check on every PR and push to `main`.
Vercel does **not** wait for it: only branch protection can block a merge.
