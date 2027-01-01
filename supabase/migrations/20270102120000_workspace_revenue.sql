begin;

alter table public.agreements add column terms text check (char_length(btrim(terms)) between 1 and 12000),
  add column signed_by uuid references auth.users,
  add column signer_name text check (char_length(btrim(signer_name)) between 1 and 140),
  add constraint agreement_digital_signature check (terms is null or
    ((signed_at is null and signed_by is null and signer_name is null) or
     (signed_at is not null and signed_by is not null and signer_name is not null)));
revoke insert(title,project_id,signed_at), update(title,signed_at) on public.agreements from authenticated;
grant insert(title,project_id,terms) on public.agreements to authenticated;

alter table public.projects add column deadline date, add column feedback_due_on date;
grant update(deadline,feedback_due_on) on public.projects to authenticated;
alter table public.change_requests add column quote_minor bigint check (quote_minor between 1 and 99999999999),
  add column quote_due_on date, add column quoted_at timestamptz,
  add column accepted_at timestamptz, add column accepted_by uuid references auth.users;
alter table public.invoices drop constraint invoices_category_check,
  add constraint invoices_category_check check (category in ('deposit','milestone','final','change')),
  add column milestone_id uuid,
  add column change_id uuid unique references public.change_requests,
  add foreign key (milestone_id,project_id) references public.milestones(id,project_id),
  add constraint invoice_links check ((milestone_id is null or category='milestone')
    and ((change_id is not null)=(category='change')));
grant insert(milestone_id) on public.invoices to authenticated;

create table public.project_pauses (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects,
  reason text not null check (char_length(btrim(reason)) between 1 and 3000),
  started_at timestamptz not null default now(),
  started_by uuid not null references auth.users,
  ended_at timestamptz,
  ended_by uuid references auth.users,
  check ((ended_at is null)=(ended_by is null))
);
create unique index one_active_pause on public.project_pauses(project_id) where ended_at is null;
alter table public.project_pauses enable row level security;
grant select on public.project_pauses to authenticated;
create policy read_project_pauses on public.project_pauses for select to authenticated
  using (workspace_private.project_access(project_id));
create trigger audit_project_pauses after insert or update on public.project_pauses
  for each row execute function workspace_private.audit_write();

create function workspace_private.sign_agreement(agreement uuid, signer text) returns void
language plpgsql security definer set search_path = '' as $$
declare project uuid;
begin
  select project_id into project from public.agreements where id=agreement and terms is not null;
  if project is null or not workspace_private.client_project(project) then
    raise exception 'Agreement unavailable' using errcode='42501'; end if;
  perform 1 from public.projects where id=project for update;
  update public.agreements set signed_at=now(),signed_by=auth.uid(),signer_name=btrim(signer)
    where id=agreement and signed_at is null;
  if not found then raise exception 'Agreement already accepted' using errcode='23514'; end if;
end $$;
create function public.sign_workspace_agreement(agreement uuid, signer text) returns void
language sql security invoker set search_path = ''
as $$ select workspace_private.sign_agreement(agreement,signer) $$;

create function workspace_private.set_pause(project uuid, reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not workspace_private.admin_access() then raise exception 'Administrator required' using errcode='42501'; end if;
  perform 1 from public.projects p where p.id=project and p.is_test
    and p.state not in ('completed','archived') for update;
  if not found or exists (select 1 from public.release_requests r where r.project_id=project and r.state='authorized')
  then raise exception 'Project unavailable' using errcode='23514'; end if;
  if reason is null then
    update public.project_pauses p set ended_at=now(),ended_by=auth.uid() where p.project_id=project and ended_at is null;
    if not found then raise exception 'Project is not paused' using errcode='23514'; end if;
  else
    insert into public.project_pauses(project_id,reason,started_by) values(project,btrim(reason),auth.uid());
  end if;
end $$;
create function public.set_workspace_pause(project uuid, reason text) returns void
language sql security invoker set search_path = ''
as $$ select workspace_private.set_pause(project,reason) $$;

create function workspace_private.quote_change(request_id uuid, amount bigint, due date) returns void
language plpgsql security definer set search_path = '' as $$
declare project uuid;
begin
  if not workspace_private.admin_access() then raise exception 'Administrator required' using errcode='42501'; end if;
  if amount is null or due is null then raise exception 'A quote needs an amount and due date' using errcode='23514'; end if;
  select project_id into project from public.change_requests where id=request_id and kind='change';
  perform 1 from public.projects p where p.id=project and p.is_test for update;
  if not found or exists(select 1 from public.release_requests r where r.project_id=project and r.state='authorized')
  then raise exception 'Project unavailable' using errcode='23514'; end if;
  update public.change_requests set quote_minor=amount,quote_due_on=due,quoted_at=now(),state='reviewed'
    where id=request_id and state<>'closed' and accepted_at is null;
  if not found then raise exception 'Change unavailable' using errcode='23514'; end if;
  insert into public.notifications(recipient_id,project_id,title)
    select m.user_id, p.id, 'A change request quote is ready to review'
    from public.projects p join public.memberships m on m.organization_id=p.organization_id where p.id=project;
end $$;
create function public.quote_workspace_change(request_id uuid, amount bigint, due date) returns void
language sql security invoker set search_path = ''
as $$ select workspace_private.quote_change(request_id,amount,due) $$;

create function workspace_private.accept_change(request_id uuid, expected_quote bigint, expected_due date) returns void
language plpgsql security definer set search_path = '' as $$
declare project public.projects%rowtype; request public.change_requests%rowtype;
begin
  select p.* into project from public.projects p join public.change_requests c on c.project_id=p.id
    where c.id=request_id and p.is_test and workspace_private.client_project(p.id) for update of p;
  if not found or exists(select 1 from public.release_requests r where r.project_id=project.id and r.state='authorized')
  then raise exception 'Change unavailable' using errcode='42501'; end if;
  select * into request from public.change_requests where id=request_id and kind='change'
    and state='reviewed' and accepted_at is null and quote_minor=expected_quote and quote_due_on=expected_due for update;
  if not found then raise exception 'Change quote unavailable or updated' using errcode='23514'; end if;
  insert into public.invoices(project_id,reference,category,currency,is_test,amount_minor,due_on,change_id)
    values(project.id,'CHG-' || upper(request.id::text),'change',project.currency,true,request.quote_minor,request.quote_due_on,request.id);
  update public.approvals set state='pending',decided_at=null,decided_by=null
    where project_id=project.id and kind='acceptance' and state='approved';
  update public.change_requests set accepted_at=now(),accepted_by=auth.uid(),state='closed' where id=request_id;
end $$;
create function public.accept_workspace_change(request_id uuid, expected_quote bigint, expected_due date) returns void
language sql security invoker set search_path = ''
as $$ select workspace_private.accept_change(request_id,expected_quote,expected_due) $$;

alter table public.payments add column refunded_minor bigint not null default 0
  check(refunded_minor between 0 and amount_minor);

create or replace function public.workspace_release_checklist(project uuid)
returns table(agreement boolean, deposit boolean, milestones boolean, acceptance boolean, final_payment boolean)
language sql stable security invoker set search_path = '' as $$
  with invoice_balances as (
    select i.category, i.amount_minor <= coalesce(sum(p.amount_minor-p.refunded_minor) filter(where p.state='verified'),0) paid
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

create or replace function workspace_private.authorize_release(project uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare test_project boolean; checks record;
begin
  if not workspace_private.admin_access() then raise exception 'Administrator MFA required' using errcode='42501'; end if;
  select p.is_test into test_project from public.projects p where p.id=project for update;
  if test_project is distinct from true then raise exception 'Only development releases are enabled'; end if;
  select * into checks from public.workspace_release_checklist(project);
  if not found or not (checks.agreement and checks.deposit and checks.milestones and checks.acceptance and checks.final_payment)
    or exists(select 1 from public.project_pauses where project_id=project and ended_at is null)
    or exists(select 1 from public.change_requests where project_id=project and kind='change' and state<>'closed')
  then raise exception 'Release requirements outstanding' using errcode='23514'; end if;
  insert into public.release_requests(project_id,state,authorized_by,authorized_at)
  values(project,'authorized',auth.uid(),now()) on conflict (project_id) do nothing;
end $$;

alter table public.documents add column handover_only boolean not null default false;
grant insert(handover_only) on public.documents to authenticated;
drop policy member_read on public.documents;
create policy member_read on public.documents for select to authenticated using (
  workspace_private.client_project(project_id) and (not handover_only or (
    exists(select 1 from public.release_requests r where r.project_id=documents.project_id and r.state='authorized')
    and exists(select 1 from public.workspace_release_checklist(documents.project_id) c
      where c.agreement and c.deposit and c.milestones and c.acceptance and c.final_payment)
  ))
);
-- Storage already joins against public.documents and therefore inherits this restriction.

create table workspace_private.checkout_attempts (
  id uuid primary key default gen_random_uuid(),
  invoice_id uuid not null references public.invoices,
  created_by uuid not null references auth.users,
  provider text not null check (provider in ('stripe','paystack')),
  amount_minor bigint not null check (amount_minor between 1 and 99999999999),
  checkout_url text,
  created_at timestamptz not null default now()
);
create index recent_invoice_checkouts on workspace_private.checkout_attempts(invoice_id,created_at desc);
alter table workspace_private.checkout_attempts enable row level security;

create function workspace_private.begin_checkout(invoice uuid, gateway text)
returns table(attempt uuid, total bigint, unit text, checkout_url text, expires_at bigint)
language plpgsql security definer set search_path = '' as $$
declare bill public.invoices%rowtype; idempotent workspace_private.checkout_attempts%rowtype; balance bigint;
begin
  if gateway not in ('stripe','paystack') or not workspace_private.invoice_access(invoice) then
    raise exception 'Invoice unavailable' using errcode='42501'; end if;
  select * into bill from public.invoices where id=invoice and is_test;
  if not found or (gateway='paystack' and bill.currency<>'NGN') then
    raise exception 'Test gateway unavailable' using errcode='23514'; end if;
  perform 1 from public.projects where id=bill.project_id for update;
  select bill.amount_minor-coalesce(sum(p.amount_minor-p.refunded_minor) filter(where p.state='verified'),0)
    into balance from public.payments p where p.invoice_id=bill.id;
  if balance<=0 then raise exception 'Invoice is already paid' using errcode='23514'; end if;
  select * into idempotent from workspace_private.checkout_attempts
    where invoice_id=bill.id and created_at>now()-interval '60 minutes'
    order by created_at desc limit 1;
  if found then
    if idempotent.provider<>gateway or idempotent.created_by<>auth.uid() or idempotent.amount_minor<>balance then
      raise exception 'Another checkout is open' using errcode='23514'; end if;
  else
    insert into workspace_private.checkout_attempts(invoice_id,created_by,provider,amount_minor)
      values(bill.id,auth.uid(),gateway,balance) returning * into idempotent;
  end if;
  return query select idempotent.id,balance,bill.currency,idempotent.checkout_url,extract(epoch from idempotent.created_at + interval '60 minutes')::bigint;
end $$;
create function public.begin_workspace_checkout(invoice uuid,gateway text)
returns table(attempt uuid,total bigint,unit text,checkout_url text,expires_at bigint)
language sql security invoker set search_path = ''
as $$ select * from workspace_private.begin_checkout(invoice,gateway) $$;

create function public.save_workspace_checkout(attempt uuid, redirect_url text) returns void
language sql security definer set search_path = '' as $$
  update workspace_private.checkout_attempts set checkout_url=redirect_url
    where id=attempt and checkout_url is null
$$;

create function public.reconcile_workspace_payment(gateway text,event_key text,kind text,attempt uuid,
  transaction_id text,amount bigint,unit text,refunded bigint,settled_at timestamptz) returns text
language plpgsql security definer set search_path = '' as $$
declare bill public.invoices%rowtype; session workspace_private.checkout_attempts%rowtype;
  ledger public.payments%rowtype; inserted integer;
begin
  select * into session from workspace_private.checkout_attempts where id=attempt and provider=gateway;
  if not found then return 'unmatched'; end if;
  select * into bill from public.invoices where id=session.invoice_id and is_test;
  if not found or bill.currency<>unit or session.amount_minor<>amount or refunded<0 or refunded>amount
  then return 'mismatch'; end if;
  perform 1 from public.projects where id=bill.project_id for update;
  insert into workspace_private.payment_events(provider,is_test,event_id,event_type)
    values(gateway,true,event_key,kind) on conflict do nothing;
  get diagnostics inserted = row_count;
  if inserted=0 then return 'duplicate'; end if;
  insert into public.payments(invoice_id,currency,is_test,amount_minor,provider,provider_reference,state,verified_at,refunded_minor)
    values(bill.id,unit,true,amount,gateway,transaction_id,'verified',settled_at,refunded)
    on conflict (provider,is_test,provider_reference) do update set
      refunded_minor=greatest(public.payments.refunded_minor,excluded.refunded_minor)
    where public.payments.invoice_id=excluded.invoice_id and public.payments.amount_minor=excluded.amount_minor
    returning * into ledger;
  if not found then raise exception 'Transaction already assigned to another invoice' using errcode='23514'; end if;
  update workspace_private.payment_events set payment_id=ledger.id,processed_at=now()
    where provider=gateway and is_test and event_id=event_key;
  return 'reconciled';
end $$;

alter table public.notifications add column reminder_key text;
create unique index workspace_reminder_delivery on public.notifications(recipient_id,reminder_key);

create function public.queue_workspace_reminders() returns integer
language plpgsql security definer set search_path = '' as $$
declare inserted integer;
begin
  insert into public.notifications(recipient_id,project_id,title,reminder_key)
    select m.user_id,p.id,'Overdue test invoice ' || i.reference,
      i.id::text || ':' || ((current_date-i.due_on)/7)::text
    from public.invoices i join public.projects p on p.id=i.project_id
    join public.memberships m on m.organization_id=p.organization_id
    where p.is_test and i.due_on<current_date and i.amount_minor>(
      select coalesce(sum(t.amount_minor-t.refunded_minor),0) from public.payments t where invoice_id=i.id and t.state='verified')
    on conflict do nothing;
  get diagnostics inserted = row_count;
  return inserted;
end $$;

revoke execute on function workspace_private.sign_agreement(uuid,text),workspace_private.set_pause(uuid,text),
  workspace_private.quote_change(uuid,bigint,date),workspace_private.accept_change(uuid,bigint,date),
  workspace_private.begin_checkout(uuid,text),
  public.sign_workspace_agreement(uuid,text),public.set_workspace_pause(uuid,text),
  public.quote_workspace_change(uuid,bigint,date),public.accept_workspace_change(uuid,bigint,date),
  public.begin_workspace_checkout(uuid,text),public.save_workspace_checkout(uuid,text),
  public.reconcile_workspace_payment(text,text,text,uuid,text,bigint,text,bigint,timestamptz),
  public.queue_workspace_reminders() from public,anon,authenticated;

grant execute on function workspace_private.sign_agreement(uuid,text),workspace_private.set_pause(uuid,text),
  workspace_private.quote_change(uuid,bigint,date),workspace_private.accept_change(uuid,bigint,date),
  workspace_private.begin_checkout(uuid,text),public.sign_workspace_agreement(uuid,text),
  public.set_workspace_pause(uuid,text),public.quote_workspace_change(uuid,bigint,date),
  public.accept_workspace_change(uuid,bigint,date),public.begin_workspace_checkout(uuid,text) to authenticated;
grant execute on function public.save_workspace_checkout(uuid,text),
  public.reconcile_workspace_payment(text,text,text,uuid,text,bigint,text,bigint,timestamptz),
  public.queue_workspace_reminders() to service_role;

commit;
