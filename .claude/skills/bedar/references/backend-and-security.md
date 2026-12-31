# Backend: Supabase schema, RLS, auth, content format

Migrations are in `supabase/migrations/`, **one domain per file**, each table's
indexes, triggers and RLS policies in the same file that creates it, so "who may
write here" is answered where the table is born. Ordered by filename:
foundations → profiles → media → redirects → pages → collections →
global_content → versions → realtime → services → form_submissions → seo_settings.

Add a change as a **new, later-timestamped migration**; never edit an applied one.
**A new function is callable by any visitor** at `/rest/v1/rpc/<name>` until it is
revoked from `public, anon, authenticated`; grant back only what a client calls
(see `20261231120000_restrict_function_execute.sql`).
`npm run db:push` applies to the linked project; `npm run db:reset` rebuilds a
local DB from zero (needs Docker) — the fastest check that migrations apply cleanly.
If `db push` fails with `must be owner of table objects` on `storage.objects`
policies (`…_media.sql`), run those `create policy … on storage.objects`
statements from the Supabase SQL editor.

## Tables

`profiles` (users + role) · `pages`, `page_fields` · `collection_items`
(articles/news/programs, one table + discriminator) · `testimonials`,
`faq_items` · `services` · `navigation_items` (navbar + footer, one ordered
tree) · `site_settings` · `media` (index over the Storage bucket) · `redirects` ·
`content_versions` (append-only) · `form_submissions`.

## Authorisation model

| Role | May |
| --- | --- |
| `anon` | read published pages/items, visible nav, public settings, enabled redirects, media |
| `editor` | the above unpublished too, plus write content |
| `admin` | everything, plus users, integrations, captcha, consent, manual redirects, version pruning |

- `public.auth_role()` re-reads the role from `profiles` on **every statement**.
  The role in the browser is a rendering hint.
- `public.has_required_aal()` demands `aal2` from anyone with an enrolled second
  factor and tolerates `aal1` from anyone without (the first admin must reach
  the enrolment screen). `RequireAuth` closes that gap in the UI by refusing
  every route except `/admin/security` until a factor exists.
- `public.can_edit()` / `public.can_administer()` compose those two.
  **Every write policy is one of them.** Never write a policy that checks
  `is_editor()` alone — that drops the 2FA half.
- Client-side auth (`RequireAuth`) is a UX guard, not a boundary. Bypassing it
  shows an empty dashboard, not data.

## SQL rules that bit us

- **A `language sql` function body is validated at CREATE time.** `auth_role()`
  reads `profiles`, so it lives in the profiles migration, not before it.
- **SECURITY DEFINER functions pin `set search_path = ''`** and schema-qualify
  every name. An unqualified name there is the hijack.
- **RLS-refused writes come back as `PGRST116` (zero rows), not `42501`** — an
  UPDATE simply matches nothing. Error text must name both causes (RLS refusal or
  a deleted record).
- Anything RLS cannot express is a **trigger**: `guard_profile_privileges`
  (nobody edits their own role), `guard_last_admin`, `navigation_items_depth_guard`
  (two nav levels), `record_path_change()` (a path change writes a 301, repoints
  existing redirects so no chain forms, cascades to child pages), featured-item
  exclusivity (partial unique index + trigger that un-features the previous one),
  `record_version()` (snapshots the row as jsonb on every insert/update/delete,
  skips no-op saves; history has no INSERT/UPDATE policy for any client role).
- `is_hidden_from_search` is one switch for noindex *and* sitemap exclusion — but
  see `content-and-pages.md`: only the sitemap half is wired to a robots tag today.

## First-time project setup

1. `supabase link --project-ref <ref>` then `npm run db:push`.
2. Auth → Providers → Email: **turn off "Enable sign ups"** (accounts are by
   invitation; `config.toml` sets this only for the local stack).
3. Auth → Multi-Factor: **enable TOTP**, or `mfa.enroll()` fails.
4. Auth → URL Configuration: site URL + the preview-deploy pattern in the
   redirect allow-list.
5. Create the first user. `handle_new_user` makes the **first** account `admin`;
   every later one starts as `editor`.
6. `SUPABASE_URL=… SUPABASE_SERVICE_ROLE_KEY=… npm run db:seed` (idempotent).

**Inviting users happens in the Supabase dashboard**, not in the app:
`auth.admin.inviteUserByEmail` needs the service-role key, which can never be in a
browser bundle.

## Two-factor

TOTP only (no SMS: costs nothing per login, no phone number, survives SIM swap).
`/admin/security` enrols (QR + manual secret) and removes; `/admin/login` grows a
second step derived from the session's assurance level (not local state), so a
reload mid-challenge does not drop back to the password field.

## How the public site reads data (without `supabase-js`)

`src/services/publicContent.js` uses plain `fetch` + the anon key over PostgREST;
`services/realtime.js` speaks the Phoenix WebSocket protocol by hand for the same
reason. The anon key is public by design and protected by RLS. Read scopes:
collections, testimonials, faq, services, pages, navigation, settings. Merge rules
are in `content-and-pages.md`. The bundle must stay clean:

```bash
npm run build && grep -c supabase dist/index.html   # must print 0
```

`AuthProvider` is mounted inside the lazy admin branch (`layouts/AdminShell.jsx`).
`routes.jsx` must not statically import anything reaching it — which is why
`ProtectedAdminLayout.jsx` exists instead of composing `RequireAuth` +
`AdminLayout` inline in the route table.

## Long-form content: block array in jsonb, never HTML

Bodies are stored as `[{type:'p'|'h2'|'h3'|'h4'|'quote'|'ul'|'ol'|'image'|'divider', …}]`
and rendered by `components/ui/RichText.jsx` as **React elements**. Editors write
in ONE rich-text field (`RichTextEditor`, a `contentEditable` surface), but
`utils/richtext.js` converts the DOM back to blocks. `domToBlocks` is both the
serialiser **and the sanitiser** — it keeps only what the block model can express,
dropping pasted `<script>`, `<style>`, inline handlers, `javascript:` hrefs and
`data:` images. Bodies in the old `{type, text}` shape still render
(`normalizeBlocks` is the one place that knows).

Never store the editor's HTML or use `dangerouslySetInnerHTML` for it: RLS does
not help there — an editor is *authorised* to write, so authored markup would make
every editor account an XSS vector.

The one deliberate exception is the **custom head/footer code fields**
(`integrations`), which execute administrator-supplied JavaScript because the
client's notes §5 ask for that. The gate is `min_role = 'admin'` on that settings
row, enforced in SQL by a policy composing the role check with
`has_required_aal()`.

## Secrets

`site_settings` is readable by anonymous visitors. **Nothing secret may be stored
there.** The reCAPTCHA *site* key is a setting; its *secret* is the env var
`RECAPTCHA_SECRET_KEY`. `SUPABASE_SERVICE_ROLE_KEY` bypasses every RLS policy: it
is for `api/*` and the seed script only, never `VITE_`, never in `src/`.
`form_submissions` deliberately has **no anon insert policy** — one would be an
open unauthenticated write endpoint reachable with the key that ships in the
bundle. The `api/` functions are its only writer.
