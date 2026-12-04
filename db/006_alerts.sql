-- Private, opt-in publication-triggered notifications; apply after 005.
begin;
alter table public.customer_accounts add column alerts_enabled boolean not null default false;
create table public.account_watches (
 subject text not null references public.customer_accounts(subject) on delete cascade,
 plan_id bigint not null references public.plans(id),
 duration_months integer not null,
 eligibility text not null check(eligibility in ('new','renewal')),
 price_basis text not null check(price_basis in ('subscription','new connection total')),
 baseline_offer bigint not null references public.offer_revisions(id),
 primary key(subject,plan_id,duration_months,eligibility,price_basis)
);
create index on public.account_watches(plan_id,duration_months,eligibility,price_basis);
create table public.account_notifications (
 id bigint generated always as identity primary key,
 subject text not null references public.customer_accounts(subject) on delete cascade,
 offer_id bigint not null references public.offer_revisions(id),
 old_price numeric(12,2) not null check(old_price>=0),
 new_price numeric(12,2) not null check(new_price>=0),
 created_at timestamptz not null default now(),
 unique(subject,offer_id)
);
create index on public.account_notifications(subject,created_at desc,id desc);
alter table public.account_watches enable row level security;
alter table public.account_notifications enable row level security;
revoke all on public.account_watches,public.account_notifications from public,netkhoj_reader,netkhoj_admin,netkhoj_account;
create function public.refresh_account_watches() returns trigger language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 delete from public.account_watches where subject=new.subject;
 if not new.alerts_enabled then
  delete from public.account_notifications where subject=new.subject;
  return new;
 end if;
 insert into public.account_watches(subject,plan_id,duration_months,eligibility,price_basis,baseline_offer)
 select distinct on (r.plan_id,r.duration_months,r.eligibility,r.price_basis)
 new.subject,r.plan_id,r.duration_months,r.eligibility,r.price_basis,coalesce(active.id,r.id)
 from jsonb_array_elements(new.comparisons) c
 cross join lateral jsonb_array_elements(case when jsonb_typeof(c->'offers')='array' then c->'offers' else '[]'::jsonb end) item
 join public.offer_revisions r on 'v'||r.id::text=item->>'id'
 left join lateral (
  select v.id from public.offer_revisions v join public.plans p on p.id=v.plan_id join public.isps i on i.id=p.isp_id
  where v.plan_id=r.plan_id and v.duration_months=r.duration_months and v.eligibility=r.eligibility and v.price_basis=r.price_basis
   and v.published and v.evidence_status='verified' and v.verified_at is not null and v.amount_npr is not null and v.tax_basis='tax inclusive'
   and (v.effective_from is null or v.effective_from<=now()) and v.effective_until>now() and i.approved
  order by v.id desc limit 1
 ) active on true
 where c->>'mode'='verified' and item->>'status'='verified' and r.evidence_status='verified'
 and r.verified_at is not null and r.amount_npr is not null and r.eligibility in ('new','renewal') and r.tax_basis='tax inclusive'
 order by r.plan_id,r.duration_months,r.eligibility,r.price_basis,r.id desc;
 return new;
end $$;
create trigger refresh_account_watches after insert or update of comparisons,alerts_enabled on public.customer_accounts for each row execute function public.refresh_account_watches();
create function public.account_notify_publication() returns trigger language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 if not new.published or new.evidence_status<>'verified' or new.verified_at is null or new.amount_npr is null or new.tax_basis is distinct from 'tax inclusive'
 or new.eligibility not in ('new','renewal') or new.effective_until is null or new.effective_until<=now() or (new.effective_from is not null and new.effective_from>now()) then return new; end if;
 insert into public.account_notifications(subject,offer_id,old_price,new_price)
 select w.subject,new.id,prior.amount_npr,new.amount_npr from public.account_watches w join public.offer_revisions prior on prior.id=w.baseline_offer
 where w.plan_id=new.plan_id and w.duration_months=new.duration_months and w.eligibility=new.eligibility and w.price_basis=new.price_basis
 and prior.id<>new.id and prior.amount_npr<>new.amount_npr
 on conflict(subject,offer_id) do nothing;
 update public.account_watches w set baseline_offer=new.id where w.plan_id=new.plan_id and w.duration_months=new.duration_months and w.eligibility=new.eligibility and w.price_basis=new.price_basis;
 delete from public.account_notifications n using (
  select id,row_number() over(partition by subject order by created_at desc,id desc) as pos from public.account_notifications
  where subject in (select subject from public.account_watches w where w.plan_id=new.plan_id and w.duration_months=new.duration_months and w.eligibility=new.eligibility and w.price_basis=new.price_basis)
 ) stale where n.id=stale.id and stale.pos>100;
 return new;
end $$;
create trigger notify_verified_publication after insert on public.offer_revisions for each row execute function public.account_notify_publication();
create function public.account_set_alerts(p_subject text,p_enabled boolean) returns table(enabled boolean)
language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 if p_subject is null or length(p_subject) not between 1 and 200 or p_enabled is null then raise exception 'Invalid preference'; end if;
 insert into public.customer_accounts(subject,alerts_enabled) values(p_subject,p_enabled)
 on conflict(subject) do update set alerts_enabled=excluded.alerts_enabled;
 return query select a.alerts_enabled from public.customer_accounts a where a.subject=p_subject;
end $$;
create function public.account_alert_state(p_subject text) returns table(enabled boolean,notifications jsonb)
language sql security definer set search_path=pg_catalog,public as $$
 select coalesce((select a.alerts_enabled from public.customer_accounts a where a.subject=p_subject),false),
 coalesce((select jsonb_agg(jsonb_build_object('id',n.id::text,'provider',i.name,'old_price',n.old_price,'new_price',n.new_price,'created_at',n.created_at) order by n.created_at desc,n.id desc)
 from public.account_notifications n join public.offer_revisions r on r.id=n.offer_id join public.plans p on p.id=r.plan_id join public.isps i on i.id=p.isp_id
 where n.subject=p_subject and i.approved),'[]'::jsonb)
$$;
revoke all on function public.refresh_account_watches(),public.account_notify_publication(),public.account_set_alerts(text,boolean),public.account_alert_state(text) from public;
grant execute on function public.account_set_alerts(text,boolean),public.account_alert_state(text) to netkhoj_account;
commit;
