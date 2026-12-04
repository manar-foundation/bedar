# Dashboard (`/admin`)

Arabic, RTL, dark-only. Every screen reads and writes Supabase directly — there
is no API layer in between, because RLS *is* the authorisation layer and a Node
tier in front would only be a second place to forget a policy. (The `api/` folder
exists solely for the public forms, robots, sitemap and HTML.)

## Screens

| Screen | Spec | Edits |
| --- | --- | --- |
| لوحة التحكم | — | counts, drafts waiting, recent edits |
| الصفحات | §2 §5 §6 | page fields, slug, parent, SEO, publish state |
| الهيدر والفوتر | §3.1 | navigation tree, header CTA, footer copy |
| المجموعات | §3.2 | articles, news, programs, services, testimonials, FAQ |
| مكتبة الوسائط | §7 | upload, alt text, usage, delete |
| طلبات النماذج | notes §2 | contact + newsletter submissions, filter, triage, CSV |
| إعادة التوجيه | §8 | old → new path, 301/302, enable |
| التكاملات | §11 §4 | GTM, Search Console, head/footer code, per-form events, captcha |
| سجل النسخ | §10 | every content edit, with restore |
| المستخدمون | §9 | roles, activation |
| الأمان | §13 | TOTP enrolment |
| إعدادات SEO | §6 §12 | organisation schema, social, robots.txt, sitemap, consent |

Routes live in `src/routes.jsx` (all lazy). Pages in `src/pages/admin/`, shared
pieces in `src/components/admin/` (`AdminPage DataState SaveBar FieldEditor
RichTextEditor ListEditor ImageField MediaPicker SeoSection ConfirmDialog
IconAction`) — a separate barrel from `@components/ui`.

## Rules

- **Queries live in `src/services/*Service.js`.** `.from(TABLE)` must not appear
  in a component. Services throw `Error`s with **Arabic messages**; `db.js` maps
  SQLSTATEs and passes trigger-raised Arabic through untouched
  (e.g. `لا يمكن إزالة آخر حساب مدير`).
- **Every write goes through `db.mutate(table, query)`** — it unwraps the result
  and calls `publish(table)` on the content bus so the public site refetches.
  A reorder loop publishes **once at the end**, not per row.
- **Seed a form during render, never in an effect.** Compare the loaded object's
  identity:
  ```js
  if (data && data !== loaded) { setLoaded(data); setForm(toForm(data)); }
  ```
  An effect renders one frame of the previous record's values and trips
  `react-hooks/set-state-in-effect`. Do not call `setState` synchronously in an
  effect body anywhere — derive in the initialiser, adjust during render with a
  previous-value comparison, or use `useSyncExternalStore` for external stores.
- **No autosave.** `SaveBar` shows when the form differs from what was loaded and
  arms `beforeunload`. A page is live copy two people may be editing; when a
  half-written sentence becomes the public site is an editor's decision.
- **Don't re-implement a database rule in the browser.** Write the intent, show
  the returned error.
- **Media deletion order: storage first, row second.** A half-failure then leaves
  a visible row with a missing file (noticeable, retryable) rather than bytes
  nobody can see.
- **Intentionally absent — don't "fix":** pages cannot be created or deleted
  (built in code, spec §2/§14) and there is no "invite user" button (needs the
  service-role key; done in the Supabase dashboard). Each screen says so.
- Out of scope for v1 (spec §14): visual page builder, multilingual, editable 404,
  maintenance mode, theme controls. Check §14 before building anything
  tempting.

## Adding a dashboard-editable field to a page

1. Give the field a dotted key in the page's export in `content/pages.js`
   (`hero.title`) and read it in the page via `usePage(...)`.
2. `npm run db:seed` so a `page_fields` row exists.
3. It now appears in الصفحات → that page; the DB value wins over the seed.

## Adding a new content table

New migration (own file: table + indexes + triggers + RLS using
`can_edit()`/`can_administer()`), a `src/services/<x>Service.js`, a screen under
`pages/admin/`, a route, a sidebar entry, and — if the public site shows it — a
read in `publicContent.js` with the merge rule decided explicitly. Add the table to
the realtime publication migration if it should push live.
