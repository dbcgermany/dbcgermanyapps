-- The public key is in every visitor's browser. It could read and change all
-- tables without row level security. No app needs that: the servers use their
-- own key, the browser only signs in and uploads files.
-- Undo: grant all on all tables in schema public to anon;
--       grant execute on all functions in schema public to anon;
revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
-- Read by the websites with the public key, protected by their own policies.
grant select on public.company_info, public.legal_pages to anon;

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated, service_role;

-- The same for whatever is added later.
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke all on sequences from anon;
alter default privileges in schema public revoke execute on functions from public, anon;
alter default privileges in schema public grant execute on functions to authenticated, service_role;
