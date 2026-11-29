-- Terms / Privacy acceptance, creator 18+ confirmation, and creator consent per agency.
-- Acceptance is recorded server-side with a timestamp and the document version; joining an agency
-- is refused until the current version is accepted. Bump current_terms_version() when the text changes
-- and everyone is asked again on their next visit.
--
-- Rollback:
--   restore accept_invitation from 20261116 (team_titles_presence) definition;
--   drop function if exists public.accept_terms(text, boolean), public.current_terms_version();
--   alter table public.profiles drop column if exists terms_version, drop column if exists terms_accepted_at, drop column if exists adult_confirmed_at;
--   alter table public.creator_memberships drop column if exists consented_at;

alter table public.profiles add column if not exists terms_version text,
  add column if not exists terms_accepted_at timestamptz,
  add column if not exists adult_confirmed_at timestamptz;
alter table public.creator_memberships add column if not exists consented_at timestamptz;

-- Users may only edit the three profile fields the app writes. Acceptance, email, kind and id are
-- changed only through server functions. (A table-level grant overrides column revokes, so replace it.)
revoke update on public.profiles from authenticated, anon;
grant update (full_name, smoothing, email_notifications) on public.profiles to authenticated;

create or replace function public.current_terms_version() returns text
language sql immutable as $$ select '2026-11-30'::text $$;
grant execute on function public.current_terms_version() to anon, authenticated;

create or replace function public.accept_terms(v text, adult boolean default false) returns void
language plpgsql security definer set search_path = public as $$
declare k text;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if v is distinct from current_terms_version() then raise exception 'These terms have been updated. Reload the page and review them again.'; end if;
  select kind into k from profiles where id = auth.uid();
  if k = 'creator' and adult is not true then raise exception 'You must be 18 or older to use SubmitReel as a creator.'; end if;
  update profiles set terms_version = v, terms_accepted_at = now(),
    adult_confirmed_at = case when adult then coalesce(adult_confirmed_at, now()) else adult_confirmed_at end
  where id = auth.uid();
end $$;
revoke all on function public.accept_terms(text, boolean) from public, anon;
grant execute on function public.accept_terms(text, boolean) to authenticated;

-- Joining an agency requires the current terms (and 18+ for creators); a creator's acceptance of the
-- invite is recorded as consent for that agency to receive their content.
create or replace function public.accept_invitation(tok uuid)
 returns uuid language plpgsql security definer set search_path to 'public'
as $function$
declare inv invitations; p profiles;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  select * into p from profiles where id = auth.uid();
  if p.terms_version is distinct from current_terms_version() then raise exception 'Accept the Terms and Privacy Policy first. Reload the page to see them.'; end if;
  select * into inv from invitations where token = tok for update;
  if not found then raise exception 'This invite link is not valid'; end if;
  if inv.kind = 'creator' and p.adult_confirmed_at is null then raise exception 'You must confirm you are 18 or older to join as a creator.'; end if;
  if inv.status = 'revoked' then raise exception 'This invite was cancelled by the agency'; end if;
  if inv.status = 'accepted' and inv.accepted_by <> auth.uid() then raise exception 'This invite has already been used'; end if;
  if inv.expires_at < now() and inv.status = 'pending' then update invitations set status='expired' where id = inv.id; raise exception 'This invite has expired. Ask the agency for a new link'; end if;
  if inv.kind = 'creator' then
    insert into creator_memberships (workspace_id, creator_id, status, consented_at) values (inv.workspace_id, auth.uid(), 'active', now())
    on conflict (workspace_id, creator_id) do update set status = 'active', joined_at = now(), consented_at = now();
  else
    insert into workspace_members (workspace_id, user_id, role, title) values (inv.workspace_id, auth.uid(), coalesce(inv.role,'reviewer'), inv.title)
    on conflict (workspace_id, user_id) do update set title = coalesce(excluded.title, workspace_members.title);
  end if;
  update invitations set status = 'accepted', accepted_by = auth.uid() where id = inv.id;
  perform audit(inv.workspace_id, 'invite.accepted', inv.id::text, jsonb_build_object('kind', inv.kind, 'terms_version', p.terms_version, 'consent', inv.kind = 'creator'));
  if inv.kind = 'creator' then
    perform notify_staff(inv.workspace_id, 'creator_joined', 'A creator joined',
      coalesce((select full_name from profiles where id = auth.uid()),'A creator') || ' accepted your invite.', '/agency/creators');
  else
    perform notify_staff(inv.workspace_id, 'staff_joined', 'New teammate',
      coalesce((select full_name from profiles where id = auth.uid()),'Someone') || coalesce(' joined as ' || inv.title, ' joined your team') || '.', '/agency/team');
  end if;
  return inv.workspace_id;
end $function$;
