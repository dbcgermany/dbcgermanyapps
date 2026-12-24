-- Needs the release in which the server reads and writes with its own key
-- (packages/supabase/src/server-client.ts). Everybody can create an account,
-- so having one must not open anything: a signed-in browser may only read its
-- own profile and its own notifications (the bell in the admin app).
begin;
set local lock_timeout = '5s';

do $$
declare open_table text;
begin
  for open_table in
    select relname from pg_class
    where relnamespace = 'public'::regnamespace and relkind in ('r', 'p') and not relrowsecurity
  loop
    execute format('alter table public.%I enable row level security', open_table);
  end loop;
end $$;

revoke all on all tables in schema public from authenticated;
revoke all on all sequences in schema public from authenticated;
-- The access rules of the file storage look up the role in the own profile.
grant select on public.profiles, public.notifications to authenticated;
-- mfa_unused_backup_codes() counts with the rights of whoever calls it.
grant select on public.mfa_backup_codes to authenticated;
drop policy if exists "own profile read" on public.profiles;
create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists "own notifications read" on public.notifications;
create policy "own notifications read" on public.notifications for select to authenticated using (user_id = (select auth.uid()));

-- Drafts of legal texts are in the same rows. The websites read them with the server's key.
revoke all on public.legal_pages from anon;
-- A view reads with its owner's rights unless told otherwise.
alter view public.event_schedule_items set (security_invoker = on);

-- Only the team opens attachments of the contact mails.
drop policy if exists "auth insert contact-mail-attachments" on storage.objects;
drop policy if exists "auth read contact-mail-attachments" on storage.objects;
drop policy if exists "staff insert contact-mail-attachments" on storage.objects;
drop policy if exists "staff read contact-mail-attachments" on storage.objects;
create policy "staff insert contact-mail-attachments" on storage.objects for insert to authenticated
  with check (bucket_id = 'contact-mail-attachments' and public.has_role('team_member'));
create policy "staff read contact-mail-attachments" on storage.objects for select to authenticated
  using (bucket_id = 'contact-mail-attachments' and public.has_role('team_member'));

-- row_to_jsonb() does not exist, so the page of a funnel always failed.
do $$
begin
  execute replace(pg_get_functiondef('public.get_funnel_kpis(uuid, timestamptz)'::regprocedure), 'row_to_jsonb(t)', 'to_jsonb(t)');
end $$;

-- Only what asks who is calling stays open to signed-in people.
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.has_role(user_role), public.list_my_sessions(), public.revoke_my_session(uuid),
  public.mfa_insert_backup_code(text), public.mfa_redeem_backup_code(text), public.mfa_seed_backup_codes(text[]),
  public.mfa_unused_backup_codes(), public.count_unread_notifications(),
  public.get_funnel_kpis(uuid, timestamptz) to authenticated;

-- The same for whatever is added later. The rule for functions is only
-- effective without naming a schema.
alter default privileges in schema public revoke all on tables from authenticated;
alter default privileges in schema public revoke all on sequences from authenticated;
alter default privileges in schema public revoke execute on functions from authenticated;
alter default privileges revoke execute on functions from public;
commit;
