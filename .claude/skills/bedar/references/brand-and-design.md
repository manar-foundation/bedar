# Brand, design system, RTL, motion

## Identity (non-negotiable)

- **Readex Pro is the only typeface.** Loaded from `index.html` with
  `preconnect` (`tokens/fonts.css` is deliberately a no-op). No Inter, no Cairo.
- **Western digits (0-9) always**, even inside Arabic prose. Use
  `src/utils/format.js` (it passes `ar-u-nu-latn` to every `Intl` call).
- **Teal palette only.** `accent-500` (#0B7A73) is reserved for primary CTAs and
  nothing else (it replaced bronze #B08968 in Aug 2026 — that colour sat outside
  the palette and failed AA). `accent-400` is the vivid tint for glows and
  gradients and **cannot carry white text**.
- **Dark-only app** (client-directed, Aug 2026): public site and dashboard.
  - `ThemeContext` asserts `data-theme="dark"` once and exposes a frozen
    `{ theme: 'dark', isDark: true }`; `PublicLayout` and `AdminLayout` each pin
    `data-theme="dark"` on their shell. Do not re-add a toggle or `Sun`/`Moon`.
  - `dark:` utilities track the attribute via `@custom-variant dark` in
    `index.css`, not `prefers-color-scheme`.
  - In dark, `.surface-dark` and `.section-wash` are transparent so the page
    reads as one continuous surface with cards floating on it. Greens were
    lightened for contrast (eyebrows/nav/CTAs → `brand-200`).
- **Voice:** warm, credible, first-person plural. No emoji in site copy. When a
  brief contains an emoji, carry it as a lucide icon instead.
- Icons are **lucide-react** (service/sector cards too — not SVG assets).
- **Motion** 140–560 ms on `cubic-bezier(0.2,0,0,1)`; everything respects
  `prefers-reduced-motion`. Endless CSS drifts must also stop under it (the
  motion tokens only zero *transitions*).

Tokens live in `src/styles/tokens/` (copied from `Bedar Design System (2)/`).
`src/styles/theme.css` bridges them to Tailwind (`bg-brand-500`, `text-ink`,
`rounded-card`, `shadow-e3`, `ease-standard`). Semantic colours use
`@theme inline` so `data-theme` re-themes live; static scales use plain `@theme`.

## Tailwind v4 / Vite 8 gotchas

- Tailwind v4 owns `--color-*`, `--font-*`, `--radius-*`, `--shadow-*`,
  `--ease-*`, `--container-*`, `--breakpoint-*`, `--text-*`, `--animate-*`.
  A design token that collides must be renamed or declared in `@theme` with
  matching values. `--container-*` was renamed `--layout-*` — keeping it would
  silently redefine `max-w-xl` as 1280px everywhere.
- Vite 8 bundles with **Rolldown**: `manualChunks` in object form is rejected;
  use `output.codeSplitting.groups`.
- Tailwind emits `transform` and padding longhands from the `utilities` layer,
  which outranks `@layer components`. Hover effects that must win (`.btn-press`,
  `.link-slide`, the AutoReveal rules) are therefore **unlayered** in
  `layout.css` / `reveal.css`.

## RTL

`dir="rtl"` is the baseline.

- Logical utilities flip for free: `ps-/pe-`, `ms-/me-`, `start-/end-`,
  `border-s-`, `rounded-s-`, `text-start`.
- Physical utilities only for things that must NOT flip (Latin code, charts).
- `translate-x-*` is physical. Declare it per direction with `rtl:` / `ltr:`.
- Named arrows are already directional. "Forward" is leftward in RTL, so a
  next-CTA is a plain `<ArrowLeft>`. `.mirror-rtl` is only for LTR-drawn icons
  with non-directional names (`LogOut`, `Reply`, `Share`).
- Wrap Latin/numeric runs inside Arabic prose in `.ltr-run`.
- DOM order is reading order. Do not reorder columns with `order-*` — tab order
  would then disagree with the layout (the copy column of `Hero` and the aside
  of `StickySplit` come first in the DOM on purpose).

## Component library (`@components/ui`, import from the barrel)

Core `Button IconButton Badge Tag` · Forms `Field Input Textarea Select
Checkbox Radio Switch FileUpload` · Surfaces `Card Modal Tooltip` · Data/nav
`Table Tabs Breadcrumbs Accordion` · Composition `Section StickySplit` ·
Blocks `Hero PageHero HeroArtwork SectionHeading ProcessSteps NumberedList
FeatureGrid ContentCard IconCard BrandCard Testimonial StatBand StatRow CtaBand
WordOrbit` · Brand `Logo Spiral SpiralDivider SocialIcon`.

`fieldChrome`/`fieldTone` live in `ui/fieldStyles.js`, not `Field.jsx` — a module
exporting both a component and constants breaks Fast Refresh. The admin barrel
is separate (`@components/admin`) because several admin pieces reach the
Supabase client.

## Composing a page

Never re-type `<section><div className="container-page section-y">`. Compose from
`Section` / `StickySplit` / `SectionHeading`; primitives are in
`src/styles/layout.css`.

| Piece | Use |
| --- | --- |
| `<Section tone size>` | section + `.container-page` + rhythm + surface |
| `<StickySplit aside ratio>` | long reads; heading half pins while content scrolls. `ratio` is aside/content: `narrow 0.8/1.2`, `even`, `wide 1.15/0.85`, `roomy 0.68/1.32` |
| `<SectionHeading layout>` | `stack` (centred/start), `split` (title + CTA, hairline), `aside` (inside `StickySplit`) |
| `<ProcessSteps>` | **ordered** content (numbered rail; takes `date`/`meta` per step) |
| `<NumberedList>` | enumerated, *not* ordered |
| `<StatRow>` / `<StatBand>` | figures inline in one ruled row / tiled full band |
| `<IconCard>` | the one card behind every offer/value/sector grid; `compact`, `titleLines`, `lines` (`lines={null}` drops clamp + hover swap) |
| `<BrandCard>` | gradient + spiral watermark panel |
| `<WordOrbit>` | ring of the About values around the spiral (words come from `about.values[].title`) |
| `<CollectionListing>` | `/programs`, `/blog`, `/news`: newest item full width, rest in a derived grid |

- **Alternate the band shape down a page** — `split` for listings, `aside` for
  long reads, centred only where the content is symmetrical. A page of
  identically-centred headings reads as a template.
- A split header's link label and an aside's lede are **copy**: put them in
  `content/pages.js`.
- Pair `IconCard` grids with `auto-rows-fr`. A 4-up grid at ~278px tiles cannot
  hold an unclamped long description; use 3-up.

### Interior banner

Every non-home page opens with `PageHero` (dark surface + aurora + oversized
spiral watermark, start-aligned column: breadcrumbs → category chip → eyebrow →
`h1` → date). The eyebrow is bracketed (`/ خدمات بدار /`). Breadcrumb labels come
from the navigation via `breadcrumbsFor(href)` in `content/site.js`. The
background photo is a prop set in `content/page-banners.js` (see
`content-and-pages.md`); the image is dimmed to 30% under a scrim — **never
pre-darken the file**. `Hero` itself is the homepage's split shape only.

## The interaction language

Five CSS primitives carry every hover; reuse them rather than writing a new
transition per component.

- `.media-frame` + `.media-zoom` — 10px window clipping an image that scales to
  1.06 (the frame must not scale).
- `.arrow-link` — gap opens 4→12px; logical, so it travels leftward in RTL.
- `.band-tile` — card hover: 3px lift, shadow, brighter edge, accent line wipe.
  Transform/opacity/shadow only.
- `.swap-rest` + `.swap-in` — the card's two faces. **The incoming face draws the
  title exactly like the resting one** (same size/weight/colour/rule); only the
  icon and clamped paragraph swap. Where hover is the only way in, the
  `@media (hover: none)` fallback drops the clamp and hides the swap layer.
- `.stat-row`, `.word-orbit*`, `.process-rail(-fill)`, `.process-step-copy`,
  `.footer-band`, `.quote-panel/.quote-stack`, `.social-chip`.

`.btn-press` (scale 0.96) and `.link-slide` (10px on `padding-inline-start`) are
unlayered and scoped to `.public-site` — `Button` is shared with the dashboard.

### Rules inside the motion code that are easy to undo

- **`ProcessSteps` rail** is drawn per segment, from a marker's outer edge to the
  next one's, never centre to centre. `last:` on the copy div matches every step
  (it is always the last child of its own `<li>`) — the gap lives in CSS keyed
  off `.process-step:not(:last-child)`.
- **WordOrbit entrance:** a *shell* moves while the *ring inside* spins (a running
  animation beats a transition on the same property). `.word-orbit-rings` must
  keep `overflow: hidden` (safe there because nothing inside is sticky). Numbers
  live in `tokens/motion.css` as `--dur-entrance*`.
- **Hero:** only the photograph leaves on scroll (`ScrollExit`); the arcs stay
  drawn. `ScrollExit` must never be the same element as `.hero-artwork-photo`
  (its `forwards` animation outranks Framer's inline styles). Scroll range is the
  hero *section's*, published on `HeroScrollContext`.
- **`Reveal` / `StaggerItem`** variants: `rise` (default), `lift`, `fall`,
  `slide` (`x` is physical, not RTL-flipped). A grid whose visual order is not
  DOM order sets the parent `step` to 0 and gives each item its own `delay`.
- **`AutoReveal`** (mounted once in `PublicLayout`) reveals everything not
  hand-animated, from ONE IntersectionObserver. It skips any subtree Framer owns
  (`data-reveal="off"`), supports `data-no-reveal` and `data-reveal="on|left|right"`,
  only ever hides via attributes the observer writes (no JS ⇒ fully visible),
  removes the attribute once settled (otherwise a lingering `transform: none`
  outranks `.band-tile:hover`), staggers by arrival batch not DOM position, and
  **`flushTail()` guarantees nothing stays hidden at the bottom of the page**
  (it once hid the footer's legal bar site-wide). If you change `ROOT_MARGIN`,
  keep that guard.

## Section glows and sticky

Glows live on `.section-glow-layer`, an absolutely-positioned **sibling** of the
content that `<Section>` renders. `overflow: hidden` on an ancestor turns it into
a scroll container and `position: sticky` silently stops pinning; `clip-path`
fixes sticky but leaves the circles in the scrollable area (+112px horizontal
scroll on every glowing page). If new decoration needs clipping, give it its own
clipped layer. Check: `document.documentElement.scrollWidth - innerWidth === 0`
and a pinned column's `getBoundingClientRect().top === 120`.

## Announcement bar

`AnnouncementBar` sits above the navbar; its height is `--bar-h`, folded into
`--nav-h`. Text, CTA label, link and `enabled` are fields of `announcement` in
`content/site.js`. It hides on its own target page and under it
(`showAnnouncement(pathname)`). `enabled: false` removes the bar *and* the space
it reserves.
