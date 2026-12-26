-- The API already blocks viewers from writing. The public Supabase key can reach these
-- tables directly, so the same rules have to live in the database too.

create or replace function public.can_write(p_org uuid) returns boolean
language sql stable security definer set search_path=public as $$
 select public.has_org_role(p_org,array['owner','admin','manager','member']::public.organization_role[]);
$$;

-- Members read, writers write.
do $$
declare t text;
begin
 foreach t in array array['customers','services','quotes','quote_items','quote_versions'] loop
  execute format('drop policy if exists %I on public.%I', t||'_all', t);
  execute format('drop policy if exists %I on public.%I', t||'_select', t);
  execute format('drop policy if exists %I on public.%I', t||'_write', t);
  execute format('create policy %I on public.%I for select to authenticated using(public.is_org_member(organization_id))', t||'_select', t);
  execute format('create policy %I on public.%I for all to authenticated using(public.can_write(organization_id)) with check(public.can_write(organization_id))', t||'_write', t);
 end loop;
end $$;

-- AI history can be added to, never edited or deleted: the hourly limit counts these rows.
drop policy if exists ai_generations_all on public.ai_generations;
drop policy if exists ai_generations_select on public.ai_generations;
drop policy if exists ai_generations_insert on public.ai_generations;
create policy ai_generations_select on public.ai_generations for select to authenticated using(public.is_org_member(organization_id));
create policy ai_generations_insert on public.ai_generations for insert to authenticated
 with check(public.can_write(organization_id) and user_id=auth.uid());

-- Audit entries must name the person who really made them.
drop policy if exists audit_logs_insert on public.audit_logs;
create policy audit_logs_insert on public.audit_logs for insert to authenticated
 with check(public.can_write(organization_id) and user_id=auth.uid());

-- Public links: writers create, managers and up turn off. Nobody can bring a link back or delete the record.
drop policy if exists public_quote_tokens_member on public.public_quote_tokens;
drop policy if exists public_quote_tokens_select on public.public_quote_tokens;
drop policy if exists public_quote_tokens_insert on public.public_quote_tokens;
drop policy if exists public_quote_tokens_revoke on public.public_quote_tokens;
create policy public_quote_tokens_select on public.public_quote_tokens for select to authenticated using(public.is_org_member(organization_id));
create policy public_quote_tokens_insert on public.public_quote_tokens for insert to authenticated
 with check(public.can_write(organization_id) and created_by=auth.uid());
create policy public_quote_tokens_revoke on public.public_quote_tokens for update to authenticated
 using(revoked_at is null and public.has_org_role(organization_id,array['owner','admin','manager']::public.organization_role[]))
 with check(revoked_at is not null and public.has_org_role(organization_id,array['owner','admin','manager']::public.organization_role[]));

-- Admins manage the team, but cannot create, change or remove an owner.
drop policy if exists members_manage on public.organization_members;
drop policy if exists members_owner_manage on public.organization_members;
drop policy if exists members_admin_manage on public.organization_members;
create policy members_owner_manage on public.organization_members for all to authenticated
 using(public.has_org_role(organization_id,array['owner']::public.organization_role[]))
 with check(public.has_org_role(organization_id,array['owner']::public.organization_role[]));
create policy members_admin_manage on public.organization_members for all to authenticated
 using(role<>'owner' and public.has_org_role(organization_id,array['admin']::public.organization_role[]))
 with check(role<>'owner' and public.has_org_role(organization_id,array['admin']::public.organization_role[]));

create index if not exists ai_generations_org_idx on public.ai_generations(organization_id,created_at desc);
create index if not exists quotes_customer_idx on public.quotes(customer_id);
create index if not exists quote_items_service_idx on public.quote_items(service_id);
