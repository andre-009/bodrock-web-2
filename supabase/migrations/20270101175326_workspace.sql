begin;

create schema workspace_private;
revoke all on schema workspace_private from public;
grant usage on schema workspace_private to authenticated;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  display_name text not null default '' check (length(display_name) <= 120),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table workspace_private.administrators (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  billing_email text check (char_length(billing_email) <= 254),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index organizations_name_unique on public.organizations (lower(btrim(name)));
create table public.memberships (
  organization_id uuid not null references public.organizations on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);
create index memberships_user_idx on public.memberships(user_id, organization_id);
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text not null check (char_length(email) between 3 and 254),
  source text not null default 'Manual' check (char_length(source) <= 100),
  state text not null default 'new' check (state in ('new','contacted','qualified','closed')),
  note text not null default '' check (char_length(note) <= 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations,
  name text not null check (char_length(btrim(name)) between 1 and 140),
  description text not null default '' check (char_length(description) <= 3000),
  state text not null default 'planned' check (state in ('planned','active','review','completed','archived')),
  currency text not null default 'NGN' check (currency in ('NGN','USD','GBP','EUR')),
  is_test boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, currency, is_test)
);
create index projects_organization_idx on public.projects(organization_id);
create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects,
  title text not null check (char_length(btrim(title)) between 1 and 140),
  due_on date,
  state text not null default 'planned' check (state in ('planned','active','ready','complete')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, project_id)
);
create table public.agreements (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects,
  title text not null check (char_length(btrim(title)) between 1 and 140),
  signed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null,
  reference text not null unique check (char_length(btrim(reference)) between 1 and 60),
  category text not null check (category in ('deposit','milestone','final')),
  currency text not null,
  is_test boolean not null,
  amount_minor bigint not null check (amount_minor between 1 and 99999999999),
  due_on date not null,
  created_at timestamptz not null default now(),
  foreign key (project_id,currency,is_test) references public.projects(id,currency,is_test),
  unique (id,currency,is_test)
);
create unique index invoices_delivery_stage_unique on public.invoices(project_id,category) where category in ('deposit','final');
create index invoices_project_due_idx on public.invoices(project_id,due_on);
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null,
  currency text not null,
  is_test boolean not null,
  amount_minor bigint not null check (amount_minor between 1 and 99999999999),
  provider text not null check (provider in ('stripe','paystack','test')),
  provider_reference text not null check (char_length(provider_reference) between 1 and 180),
  state text not null check (state in ('verified','reversed')),
  verified_at timestamptz not null,
  created_at timestamptz not null default now(),
  foreign key (invoice_id,currency,is_test) references public.invoices(id,currency,is_test),
  unique (provider,is_test,provider_reference),
  check (provider <> 'test' or is_test)
);
create index payments_invoice_idx on public.payments(invoice_id);

create table workspace_private.payment_events (
  provider text not null check (provider in ('stripe','paystack')),
  is_test boolean not null,
  event_id text not null check (char_length(event_id) between 1 and 180),
  event_type text not null check (char_length(event_type) <= 100),
  payment_id uuid references public.payments,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  primary key (provider,is_test,event_id)
);
create table public.approvals (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects,
  milestone_id uuid,
  kind text not null check (kind in ('milestone','acceptance')),
  title text not null check (char_length(btrim(title)) between 1 and 140),
  state text not null default 'pending' check (state in ('pending','approved')),
  decided_by uuid references auth.users,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (milestone_id,project_id) references public.milestones(id,project_id),
  check ((kind = 'milestone') = (milestone_id is not null)),
  check ((state = 'approved') = (decided_by is not null and decided_at is not null))
);
create unique index approvals_milestone_unique on public.approvals(milestone_id) where milestone_id is not null;
create unique index approvals_acceptance_unique on public.approvals(project_id) where kind = 'acceptance';

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects,
  title text not null check (char_length(btrim(title)) between 1 and 180),
  object_name text not null unique check (object_name ~ ('^' || project_id::text || '/[A-Za-z0-9_-][A-Za-z0-9_.-]{0,150}$')),
  created_at timestamptz not null default now()
);
create table public.change_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects,
  author_id uuid not null default auth.uid() references auth.users,
  kind text not null check (kind in ('feedback','change')),
  body text not null check (char_length(btrim(body)) between 1 and 3000),
  state text not null default 'open' check (state in ('open','reviewed','closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references auth.users on delete cascade,
  project_id uuid references public.projects,
  title text not null check (char_length(btrim(title)) between 1 and 180),
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_recipient_idx on public.notifications(recipient_id,created_at desc);
create table public.release_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null unique references public.projects,
  state text not null default 'pending' check (state in ('pending','authorized')),
  authorized_by uuid references auth.users,
  authorized_at timestamptz,
  created_at timestamptz not null default now(),
  check ((state = 'authorized') = (authorized_by is not null and authorized_at is not null))
);
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  table_name text not null,
  entity_id uuid not null,
  operation text not null check (operation in ('INSERT','UPDATE','DELETE')),
  created_at timestamptz not null default now()
);

create function workspace_private.signed_user() returns boolean
language sql stable set search_path = ''
as $$ select auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false') = 'false' $$;

create function workspace_private.admin_member() returns boolean
language sql stable security definer set search_path = ''
as $$ select workspace_private.signed_user() and exists (
  select 1 from workspace_private.administrators where user_id = auth.uid()
) $$;

create function workspace_private.admin_access() returns boolean
language sql stable set search_path = ''
as $$ select workspace_private.admin_member() and coalesce(auth.jwt()->>'aal','') = 'aal2' $$;

create function workspace_private.member_of(organization uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select workspace_private.signed_user() and exists (
  select 1 from public.memberships m where m.organization_id = organization and m.user_id = auth.uid()
) $$;

create function workspace_private.client_project(project uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.projects p where p.id = project
    and workspace_private.member_of(p.organization_id) and not workspace_private.admin_member()
) $$;

create function workspace_private.project_access(project uuid) returns boolean
language sql stable set search_path = ''
as $$ select workspace_private.admin_access() or workspace_private.client_project(project) $$;

create function workspace_private.invoice_access(invoice uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (
  select 1 from public.invoices i where i.id = invoice and workspace_private.project_access(i.project_id)
) $$;

create function public.workspace_access() returns text
language sql stable security invoker set search_path = ''
as $$ select case
  when not workspace_private.signed_user() then 'none'
  when workspace_private.admin_access() then 'admin'
  when workspace_private.admin_member() then 'mfa'
  when exists (select 1 from public.memberships where user_id = auth.uid()) then 'client'
  else 'none' end $$;

do $$
declare relation text;
begin
  foreach relation in array array['profiles','organizations','memberships','leads','projects','milestones','agreements','invoices','payments','approvals','documents','change_requests','notifications','release_requests','audit_logs']
  loop
    execute format('alter table public.%I enable row level security',relation);
    execute format('revoke all on public.%I from public, anon, authenticated',relation);
    execute format('grant select on public.%I to authenticated',relation);
    execute format('create policy staff_read on public.%I for select to authenticated using ((select workspace_private.admin_access()))',relation);
  end loop;
  foreach relation in array array['milestones','agreements','invoices','approvals','documents','change_requests','release_requests']
  loop
    execute format('create policy member_read on public.%I for select to authenticated using (workspace_private.client_project(project_id))',relation);
    execute format('create index on public.%I(project_id)',relation);
  end loop;
  foreach relation in array array['organizations','leads','projects','milestones','agreements','invoices','approvals','documents']
  loop
    execute format('create policy staff_insert on public.%I for insert to authenticated with check ((select workspace_private.admin_access()))',relation);
  end loop;
  foreach relation in array array['organizations','leads','projects','milestones','agreements','change_requests']
  loop
    execute format('create policy staff_update on public.%I for update to authenticated using ((select workspace_private.admin_access())) with check ((select workspace_private.admin_access()))',relation);
  end loop;
end $$;

create policy own_profile on public.profiles for select to authenticated
using ((select workspace_private.signed_user()) and id = (select auth.uid()));
create policy member_org on public.organizations for select to authenticated
using (workspace_private.member_of(id) and not (select workspace_private.admin_member()));
create policy own_membership on public.memberships for select to authenticated
using ((select workspace_private.signed_user()) and user_id = (select auth.uid()) and not (select workspace_private.admin_member()));
create policy member_project on public.projects for select to authenticated
using (workspace_private.member_of(organization_id) and not (select workspace_private.admin_member()));
create policy member_payment on public.payments for select to authenticated
using (workspace_private.invoice_access(invoice_id));
create policy owner_notification on public.notifications for select to authenticated
using ((select workspace_private.signed_user()) and recipient_id = (select auth.uid())
  and (project_id is null or workspace_private.project_access(project_id)));
create policy owner_notification_update on public.notifications for update to authenticated
using ((select workspace_private.signed_user()) and recipient_id = (select auth.uid())
  and (project_id is null or workspace_private.project_access(project_id)))
with check ((select workspace_private.signed_user()) and recipient_id = (select auth.uid())
  and (project_id is null or workspace_private.project_access(project_id)));
create policy client_comment on public.change_requests for insert to authenticated
with check (author_id = (select auth.uid()) and state = 'open' and workspace_private.client_project(project_id));

grant insert(name,billing_email), update(name,billing_email) on public.organizations to authenticated;
grant insert(name,email,source,state,note), update(name,email,source,state,note) on public.leads to authenticated;
grant insert(organization_id,name,description,state,currency), update(name,description,state) on public.projects to authenticated;
grant insert(project_id,title,due_on,state), update(title,due_on,state) on public.milestones to authenticated;
grant insert(project_id,title,signed_at), update(title,signed_at) on public.agreements to authenticated;
grant insert(project_id,reference,category,currency,is_test,amount_minor,due_on) on public.invoices to authenticated;
grant insert(project_id,milestone_id,kind,title) on public.approvals to authenticated;
grant insert(project_id,title,object_name) on public.documents to authenticated;
grant insert(project_id,kind,body), update(state) on public.change_requests to authenticated;
grant update(read_at) on public.notifications to authenticated;
create policy staff_invite_membership on public.memberships for insert to authenticated
with check ((select workspace_private.admin_access()));
grant insert(organization_id,user_id) on public.memberships to authenticated;
create policy staff_document_delete on public.documents for delete to authenticated
using ((select workspace_private.admin_access()));
grant delete on public.documents to authenticated;
grant insert,update on public.payments to service_role;
grant usage on schema workspace_private to service_role;
grant select,insert,update on workspace_private.payment_events to service_role;

create function workspace_private.approve(approval_id uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare project uuid; checks record; approval_kind text;
begin
  select a.project_id,a.kind into project,approval_kind from public.approvals a where a.id = approval_id;
  if project is null or not workspace_private.client_project(project) then
    raise exception 'Approval unavailable' using errcode = '42501';
  end if;
  perform 1 from public.projects where id = project for update;
  select * into checks from public.workspace_release_checklist(project);
  if not found or not (checks.agreement and checks.deposit)
    or (approval_kind='acceptance' and not checks.milestones)
  then raise exception 'Earlier delivery requirements are outstanding'; end if;
  update public.approvals set state='approved',decided_at=now(),decided_by=auth.uid()
    where id=approval_id and state='pending'
      and (kind='acceptance' or exists (select 1 from public.milestones where id=milestone_id and state in ('ready','complete')));
  if not found then raise exception 'Approval unavailable'; end if;
end $$;

create function public.approve_workspace_deliverable(approval_id uuid) returns void
language sql security invoker set search_path = ''
as $$ select workspace_private.approve(approval_id) $$;

create function public.workspace_release_checklist(project uuid)
returns table(agreement boolean, deposit boolean, milestones boolean, acceptance boolean, final_payment boolean)
language sql stable security invoker set search_path = ''
as $$
  with invoice_balances as (
    select i.category, i.amount_minor <= coalesce(sum(p.amount_minor) filter(where p.state='verified'),0) paid
    from public.invoices i left join public.payments p on p.invoice_id=i.id
    where i.project_id=project group by i.id
  )
  select
    exists (select 1 from public.agreements where project_id=project)
      and not exists (select 1 from public.agreements where project_id=project and signed_at is null),
    exists (select 1 from invoice_balances where category='deposit' and paid),
    exists (select 1 from public.milestones where project_id=project)
      and not exists (select 1 from public.milestones m where m.project_id=project and
        (m.state not in ('ready','complete') or not exists (
          select 1 from public.approvals a where a.milestone_id=m.id and a.state='approved'
        ))),
    exists (select 1 from public.approvals where project_id=project and kind='acceptance' and state='approved'),
    exists (select 1 from invoice_balances where category='final' and paid)
      and not exists (select 1 from invoice_balances where not paid)
  where workspace_private.project_access(project)
$$;

create function workspace_private.lock_project_change() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare project uuid;
begin
  if tg_table_name = 'payments' then
    select i.project_id into project from public.invoices i where i.id =
      case when tg_op='DELETE' then old.invoice_id else new.invoice_id end;
    if tg_op='UPDATE' and old.invoice_id <> new.invoice_id then raise exception 'Payment invoice is immutable'; end if;
  else
    project := case when tg_op='DELETE' then old.project_id else new.project_id end;
    if tg_op='UPDATE' and old.project_id <> new.project_id then raise exception 'Project is immutable'; end if;
  end if;
  perform 1 from public.projects where id=project for update;
  if tg_op='DELETE' then return old; else return new; end if;
end $$;

do $$
declare relation text;
begin
  foreach relation in array array['agreements','invoices','payments','approvals','milestones']
  loop
    execute format('create trigger serialize_release_changes before insert or update or delete on public.%I for each row execute function workspace_private.lock_project_change()',relation);
  end loop;
end $$;

create function workspace_private.authorize_release(project uuid) returns void
language plpgsql security definer set search_path = ''
as $$
declare test_project boolean; checks record;
begin
  if not workspace_private.admin_access() then raise exception 'Administrator MFA required' using errcode = '42501'; end if;
  select p.is_test into test_project from public.projects p where p.id=project for update;
  if test_project is distinct from true then raise exception 'Only development releases are enabled'; end if;
  select * into checks from public.workspace_release_checklist(project);
  if not found or not (checks.agreement and checks.deposit and checks.milestones and checks.acceptance and checks.final_payment)
  then raise exception 'Release requirements outstanding' using errcode = '23514'; end if;
  insert into public.release_requests(project_id,state,authorized_by,authorized_at)
  values(project,'authorized',auth.uid(),now()) on conflict (project_id) do nothing;
end $$;

create function public.authorize_workspace_release(project uuid) returns void
language sql security invoker set search_path = ''
as $$ select workspace_private.authorize_release(project) $$;

create function workspace_private.enforce_development_start() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare checks record;
begin
  if new.state in ('active','review','completed') and (tg_op='INSERT' or new.state is distinct from old.state) then
    select * into checks from public.workspace_release_checklist(new.id);
    if not found or not (checks.agreement and checks.deposit)
    then raise exception 'Signed agreement and cleared deposit are required' using errcode = '23514'; end if;
    if new.state='completed' and not exists (select 1 from public.release_requests where project_id=new.id and state='authorized')
    then raise exception 'Release must be authorized before completing a project' using errcode = '23514'; end if;
  end if;
  return new;
end $$;
create trigger enforce_development_start before insert or update of state on public.projects
for each row execute function workspace_private.enforce_development_start();

create function workspace_private.audit_member() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.audit_logs(actor_id,table_name,entity_id,operation)
  values(auth.uid(),'memberships',new.organization_id,'INSERT');
  return null;
end $$;
create trigger audit_membership after insert on public.memberships
for each row execute function workspace_private.audit_member();

create function workspace_private.audit_write() returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.audit_logs(actor_id,table_name,entity_id,operation)
  values(auth.uid(),tg_table_name,case when tg_op='DELETE' then old.id else new.id end,tg_op);
  return null;
end $$;

create function workspace_private.notify_project() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare notice text; org uuid;
begin
  notice := case tg_table_name
    when 'invoices' then 'A project invoice was added.'
    when 'approvals' then case when tg_op='INSERT' then 'A deliverable is ready for review.' else 'The client approved a deliverable.' end
    when 'change_requests' then 'The client sent project feedback.'
    when 'release_requests' then 'Development release was authorized.'
  end;
  if tg_table_name='change_requests' or (tg_table_name='approvals' and tg_op='UPDATE') then
    insert into public.notifications(recipient_id,project_id,title)
    select user_id,new.project_id,notice from workspace_private.administrators;
  else
    select organization_id into org from public.projects where id=new.project_id;
    insert into public.notifications(recipient_id,project_id,title)
    select m.user_id,new.project_id,notice from public.memberships m where m.organization_id=org;
  end if;
  return null;
end $$;
create trigger invoice_notice after insert on public.invoices for each row execute function workspace_private.notify_project();
create trigger approval_notice after insert or update of state on public.approvals for each row execute function workspace_private.notify_project();
create trigger feedback_notice after insert on public.change_requests for each row execute function workspace_private.notify_project();
create trigger release_notice after insert on public.release_requests for each row execute function workspace_private.notify_project();

create function workspace_private.touch_updated() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end $$;

do $$
declare relation text;
begin
  foreach relation in array array['profiles','organizations','leads','projects','milestones','agreements','change_requests']
  loop
    execute format('create trigger record_update_time before update on public.%I for each row execute function workspace_private.touch_updated()',relation);
  end loop;
  foreach relation in array array['organizations','leads','projects','milestones','agreements','invoices','payments','approvals','documents','change_requests','release_requests']
  loop
    execute format('create trigger audit_change after insert or update or delete on public.%I for each row execute function workspace_private.audit_write()',relation);
  end loop;
end $$;

create function workspace_private.create_profile() returns trigger
language plpgsql security definer set search_path = ''
as $$ begin insert into public.profiles(id) values(new.id) on conflict do nothing; return new; end $$;
create trigger workspace_account_created after insert on auth.users for each row execute function workspace_private.create_profile();

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('workspace-documents','workspace-documents',false,10485760,array['application/pdf','image/png','image/jpeg','text/plain']);
create policy workspace_document_read on storage.objects for select to authenticated
using (bucket_id='workspace-documents' and exists (
  select 1 from public.documents d where d.object_name=name and workspace_private.project_access(d.project_id)
));
create policy workspace_document_upload on storage.objects for insert to authenticated
with check (bucket_id='workspace-documents' and (select workspace_private.admin_access()) and exists (
  select 1 from public.documents d where d.object_name=name
));
create policy workspace_document_remove on storage.objects for delete to authenticated
using (bucket_id='workspace-documents' and (select workspace_private.admin_access()));

revoke all on all functions in schema workspace_private from public, anon, authenticated;
grant execute on function workspace_private.signed_user(), workspace_private.admin_member(), workspace_private.admin_access(),
  workspace_private.member_of(uuid),workspace_private.client_project(uuid),workspace_private.project_access(uuid),
  workspace_private.invoice_access(uuid),workspace_private.approve(uuid),workspace_private.authorize_release(uuid)
  to authenticated;
revoke all on function public.workspace_access(),public.workspace_release_checklist(uuid),
  public.approve_workspace_deliverable(uuid),public.authorize_workspace_release(uuid) from public, anon, authenticated;
grant execute on function public.workspace_access(),public.workspace_release_checklist(uuid),
  public.approve_workspace_deliverable(uuid),public.authorize_workspace_release(uuid) to authenticated;
commit;
