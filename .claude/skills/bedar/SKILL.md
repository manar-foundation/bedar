---
name: bedar
description: Working knowledge for the Bedar (بدار) platform — the Arabic-first RTL marketing site and admin dashboard for bedar.org (React 18 + Vite 8 + Tailwind v4 + Supabase + Vercel). Use this skill whenever you edit, extend, debug, deploy or verify anything in this repository - site copy or pages, a new program/article/banner/partner, brand/design/RTL styling, the /admin dashboard, Supabase migrations or RLS, the api/ serverless functions (contact, newsletter, robots, sitemap, html), forms/reCAPTCHA/analytics, SEO/noindex, or Vercel deploys - even if the request never mentions "Bedar".
---

# Bedar platform

Arabic-first (`dir="rtl"`) site for **bedar.org**, built for ThreeMS × Manar
Foundation. Two apps in one repo: the **public site** and the **dashboard**
(`/admin`). Content is edited in the dashboard, stored in Supabase, and read
live by the public site.

Read the section below that matches the task, then open the one reference file
it points to. Do not load them all.

## Which reference to open

| Task | Open |
| --- | --- |
| Colours, fonts, digits, RTL, a new section/card/component, hover/motion, dark theme | `references/brand-and-design.md` |
| Change copy, add a program/article/news/service, banners, partners, experts, announcement bar, noindex, a built landing page like `/osos` | `references/content-and-pages.md` |
| Supabase tables, migrations, RLS, roles/2FA, how the public site reads data, the rich-text body format | `references/backend-and-security.md` |
| Anything under `/admin`, `src/services/`, `src/components/admin/` | `references/dashboard.md` |
| Forms, reCAPTCHA, env vars, `api/*`, robots/sitemap, SEO injection, Vercel deploy/rollback | `references/deploy-and-api.md` |
| Proving a change works: build checks, layout measurement, testing `api/` safely | `references/verification.md` |

## Commands

```bash
npm install
npm run dev          # :5173 — serves NO api/ functions (use `vercel dev` for those)
npm run build        # → dist/
npm run lint
npm run db:push      # apply supabase/migrations/ to the linked project
npm run db:seed      # load src/content/ into Supabase (needs service-role key)
node scripts/optimize-images.mjs [--dry-run]   # re-encode photos to WebP
```

Import aliases (`@components`, `@pages`, `@utils`, `@assets`, `@content`,
`@services`, `@layouts`…) are set in `vite.config.js` — use them, not `../..`.

## Rules that are easy to break (and expensive when you do)

1. **Readex Pro only; Western digits 0-9 only.** Format every number/date with
   `src/utils/format.js` — bare `Intl` with `ar` emits ٠-٩.
2. **Dark-only.** The whole app (site and dashboard) is dark. No theme toggle,
   no light path. This supersedes the older "light-first" wording in
   `CLAUDE.md`/README — see the precedence rule below.
3. **Logical RTL utilities** (`ps-`, `me-`, `start-`, `text-start`…), never
   `pl-`/`left-`/`text-left` unless the thing must not flip.
4. **No emoji and no invented copy** in the site. Copy is the client's, verbatim.
   A copy change is a data change (`src/content/`, or the dashboard), not JSX.
5. **Supabase JS stays out of the public bundle.** After any routing/context/
   import change run `npm run build && grep -c supabase dist/index.html` → must
   print `0`. Import `hasSupabase` from `@utils/env.js`, never from the client.
6. **No `overflow: hidden` / `clip-path` on a section** that holds a sticky
   column — it silently kills `position: sticky`.
7. **The document is served by `api/html.js`**, and the build emits
   `dist/shell.html`, not `index.html`. That rename is load-bearing. Never
   "restore" `index.html`.
8. **Never put a secret behind a `VITE_` prefix.** `SUPABASE_SERVICE_ROLE_KEY`
   and `RECAPTCHA_SECRET_KEY` are server-only.
9. **Every Supabase write policy uses `can_edit()` / `can_administer()`**, never
   `is_editor()` alone — those carry the 2FA check.
10. **Do not re-implement a database rule in the browser** (featured
    exclusivity, slug-rename 301, nav depth cap, last-admin guard are triggers).

## When instructions conflict

The client iterates through Arabic "notes" documents, and those outrank
`CLAUDE.md`. When an in-file comment says "the client asked for X" and an older
document says the opposite, **the comment is newer**. Do not restore the old
behaviour — confirm with the client first. The contract documents are:

- `Bedar_Dashboard_Specification.docx` — dashboard scope v1 (cite as "spec §n";
  §14 lists what is deliberately out of scope)
- `Bedar_Website_Infrastructure.docx` — hosting, repo, deploy
- `ملاحظات لوحة التحكم في موقع بدار.docx` — follow-up notes, eight items
  (cite as "notes §n")

## Terminology the client decided

- **"دعم مالي"**, not "منحة مالية", across the project.
- Programme participants are **"المشاريع" / "مشروع ناشئ"**, not "الشركات".
- Voice: warm, credible, first-person plural (نعمل، نستقطب). No jargon, no hype.

## Working style that has paid off here

- Verify by **measurement, not by eye** — the site is animation-heavy and RTL,
  so real defects are geometric (see `references/verification.md`).
- A local test whose environment is convenient is not a test. Test with the
  values production really has, including wrong or dead ones.
- Branch off `origin/main`, never off whatever is checked out; local branches
  here have lagged behind before.
- Do not commit `.env`. Never type or paste real keys into chat or code.
