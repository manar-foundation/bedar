# Verifying a change

## Always

```bash
npm run lint
npm run build && grep -c supabase dist/index.html     # must print 0
```

Then, for anything visual, measure at **320 px as well as 375, 768, 1440** — 320 is
where this layout actually breaks.

## Verify geometry, not screenshots

The site is animation-heavy and RTL, so the defects that matter are geometric
(horizontal overflow, overlap, cramped columns). When you drive it in a hidden or
collapsed browser pane:

- `document.hidden` is `true`, so `requestAnimationFrame` never fires: every
  Framer reveal sits at `opacity: 0`, scroll-linked values read 0, screenshots are
  blank or stale. That is the harness, not a bug.
- If the pane collapses fully, `innerWidth` is **0** and every
  `getBoundingClientRect()` is garbage. **Check `innerWidth` before trusting any
  measurement.**
- Page-level signal: `documentElement.scrollWidth === clientWidth`. In RTL,
  overflow past the *right* edge often doesn't extend `scrollWidth`, so also walk
  `document.querySelectorAll('body *')`, compare rects to `clientWidth`, and skip
  anything with an `overflow-x != visible` ancestor (section glows and
  `.hero-aurora` legitimately overhang inside their clipping layers).
- To find an overflow's true cause, **bisect by hiding sections** — `fixed
  inset-x-0` elements inflate to match an existing overflow, so they look like the
  culprit when they are the victim.
- Sweep routes in one call:
  `history.pushState(null,'',path); dispatchEvent(new PopStateEvent('popstate'))`.
- `html { scroll-behavior: smooth }` is set: pass `behavior: 'instant'` to
  `scrollTo` or the measurement races the scroll.
- A screenshot call resizes the viewport and resets `scrollTop` to 0. To shoot a
  section below the fold, shift the document instead:
  ```js
  document.head.insertAdjacentHTML('beforeend',
    '<style>[data-reveal]{opacity:1!important;transform:none!important}</style>');
  const y = target.getBoundingClientRect().top + scrollY - 150;
  document.querySelector('main').style.marginTop = `-${Math.round(y)}px`;
  ```
  Reset to `0px` between targets. Don't widen the override to `main *` — stripping
  every transform collapses the layout.
- **Transitions/animations without frames:** compare the two *cascade states* —
  read computed style, `classList.add(...)`, read again. For a running animation
  `el.getAnimations({subtree:true}).forEach(a => a.finish())` jumps to the end;
  to sample mid-flight, `a.pause(); a.currentTime = t`.
- **Scroll events don't fire** in the frozen pane, so `useScroll` stays at its
  initial state; dispatch `new Event('scroll')` by hand after `scrollTo`, and
  treat readings as lagging one step.
- Sticky check: a pinned column's `getBoundingClientRect().top === 120`.
- Contrast on composed layers (ambient field + `mix-blend-mode` glow): rebuild the
  stack in an `<svg><foreignObject>`, rasterise via a `data:image/svg+xml` URL into
  a canvas and read `getImageData` (Chrome doesn't taint it). Copy
  `backgroundImage`/`maskImage` from `getComputedStyle` so you measure what
  shipped.
- To judge a whole page (seams between bands, light distribution), squash it:
  `transform-origin: top center; transform: scaleY(690 / height)`. Don't use
  `documentElement.style.zoom` — it scales the layout viewport too.

## Testing `api/` handlers without touching production

The production database is live and `form_submissions` rows are **real client
enquiries**. Never post test submissions at it.

- `lib/supabase-rest.js` reads `SUPABASE_URL` **before** `VITE_SUPABASE_URL`.
  Point `SUPABASE_URL` at a local mock PostgREST server (any
  `SUPABASE_SERVICE_ROLE_KEY` string) and the handlers insert into the mock.
- Serve `dist/` and route `/api/*` to the real handlers from one Node server, so
  everything stays same-origin. The handlers need a `res.status()/res.json()`
  shim and `req.body` as the raw string.
- Best mock: **proxy the real project** — forward every GET to real Supabase with
  the real anon key, patch only the `site_settings` rows you want to vary
  (`integrations`, `organization`, `captcha`), and intercept
  `POST …/form_submissions` without forwarding. Build with
  `VITE_SUPABASE_URL=http://localhost:<mock>` to exercise the true
  dashboard→DB→site chain with nothing written.
- Build with `VITE_SUPABASE_URL= VITE_SUPABASE_ANON_KEY= npm run build` to make
  the bundle fall back to the `src/content/` seed.
- reCAPTCHA locally: Google's published v2 **checkbox** test pair (site
  `6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI`, secret
  `6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe`) works on localhost; the client's own
  key does not. The test secret **accepts any token**, so verify rejection paths
  against the real `RECAPTCHA_SECRET_KEY`.
- The content poll is visibility-gated, so a settings change made while the pane
  is hidden never reaches an open tab. Test "an edit replaces injected code" with
  a full **reload** (stale `localStorage` snapshot paints first, the live read
  replaces it — same code path).
- Always run the environment as production really is, including wrong values: set
  `SITE_URL` to a dead domain and confirm pages still render.

## Verifying a deploy

Prove it is the new build by **content**, not chunk names: Vite fingerprints
assets, so the live HTML must reference the same asset names as a local
`npm run build` (JS chunk hashes can differ when env vars differ — compare chunk
*content*). Then load the live page and repeat the geometry audit. Never push to
`main` to force a deploy; open a PR and let it merge normally.
