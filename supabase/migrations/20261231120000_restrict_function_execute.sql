-- ================================================================
-- 0013 · FUNCTION PRIVILEGES — nobody signed out may call a function
--
-- Postgres grants EXECUTE on every new function to PUBLIC, and
-- Supabase's default privileges grant it to `anon` and
-- `authenticated` by name as well. PostgREST exposes whatever those
-- roles can execute at /rest/v1/rpc/<name>, so every helper in this
-- schema was callable with the anon key that ships in the bundle.
--
-- Most of them are harmless that way (a trigger function refuses to
-- run outside a trigger). Two were not, because SECURITY DEFINER
-- bypasses RLS:
--
--   record_path_change      any visitor could create, repoint or
--                           delete a redirect
--   prune_content_versions  its guard lets a session with no user id
--                           through, meaning "a scheduled job" — but a
--                           signed-out visitor has no user id either,
--                           so any visitor could erase the history
--
-- Revoking from PUBLIC alone is not enough: the named grants have to
-- go too. `service_role` keeps its access, and `postgres` owns all of
-- these, so triggers, definer functions calling each other, and
-- pg_cron are unaffected — a trigger checks EXECUTE when it is
-- created, not when it fires.
--
-- A NEW FUNCTION needs the same treatment: revoke it from public,
-- anon and authenticated, then grant back only what calls it.
-- ================================================================

-- ── Called by triggers and by each other, never by a client ────
revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.handle_user_email_change() from public, anon, authenticated;
revoke execute on function public.guard_profile_privileges() from public, anon, authenticated;
revoke execute on function public.guard_last_admin() from public, anon, authenticated;
revoke execute on function public.record_path_change(text, text) from public, anon, authenticated;
revoke execute on function public.pages_apply_path() from public, anon, authenticated;
revoke execute on function public.pages_after_path_change() from public, anon, authenticated;
revoke execute on function public.collection_items_apply_path() from public, anon, authenticated;
revoke execute on function public.collection_items_after_path_change() from public, anon, authenticated;
revoke execute on function public.collection_items_single_featured() from public, anon, authenticated;
revoke execute on function public.navigation_items_depth_guard() from public, anon, authenticated;
revoke execute on function public.record_version() from public, anon, authenticated;
revoke execute on function public.form_submissions_stamp_handled() from public, anon, authenticated;

-- ── Called by the dashboard ────────────────────────────────────
-- The explicit grant to `authenticated` in 0008 stays; the function
-- itself refuses anyone who is not an administrator.
revoke execute on function public.prune_content_versions(integer) from public, anon;

-- ── Called from RLS policies ───────────────────────────────────
-- Policies run as the invoking role, so `authenticated` must keep
-- these. No policy that applies to `anon` calls one: the public
-- policies test a column and nothing else.
revoke execute on function public.auth_role() from public, anon;
revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.is_editor() from public, anon;
revoke execute on function public.has_required_aal() from public, anon;
revoke execute on function public.can_edit() from public, anon;
revoke execute on function public.can_administer() from public, anon;

-- ── Pin the one search_path that was left open ─────────────────
alter function public.set_updated_at() set search_path = '';
