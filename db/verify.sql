-- Run after seed as migration owner in a dedicated, newly seeded database.
-- Fixtures and temporary grants are rolled back; no archived rows are promoted.
begin;
do $$ begin
  if (select count(*) from public.isps) <> 24 then raise exception 'Expected 24 ISPs'; end if;
  if (select count(*) from public.offer_revisions) <> 100 then raise exception 'Expected 100 archived offers'; end if;
  if exists(select 1 from public.offer_revisions where published or verified_at is not null or evidence_status not in ('archived','archived calculated')) then
    raise exception 'Archive contains unexpected publication or verification'; end if;
  if (select count(distinct p.isp_id) from public.offer_revisions r join public.plans p on p.id=r.plan_id) <> 11 then raise exception 'Expected 11 priced providers'; end if;
  if (select count(*) from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relname in ('isps','plans','offer_revisions','connection_fees','coverage_evidence','verification_logs') and c.relrowsecurity) <> 6 then raise exception 'RLS not enabled for all six tables'; end if;
end $$;
-- Explicit temporary membership lets the migration owner impersonate the read-only role.
grant netkhoj_reader to current_user;
set local role netkhoj_reader;
do $$ begin
  if current_user <> 'netkhoj_reader' then raise exception 'Reader role not active'; end if;
  if (select count(*) from public.offer_revisions) <> 0 then raise exception 'Archived records leaked'; end if;
  if (select count(*) from public.isps) <> 0 then raise exception 'Unapproved providers leaked'; end if;
  if has_table_privilege(current_user,'public.offer_revisions','INSERT,UPDATE,DELETE') then raise exception 'Reader has write grants'; end if;
  if has_table_privilege(current_user,'public.verification_logs','SELECT') then raise exception 'Private review log leaked'; end if;
end $$;
reset role;
insert into public.isps(name,official_url,approved) values ('CI-only fixture','https://example.invalid',true);
insert into public.plans(isp_id,download_mbps,variant) select id,100,'Fixture' from public.isps where name='CI-only fixture';
insert into public.offer_revisions(plan_id,duration_months,amount_npr,eligibility,price_basis,evidence_status,source_url,verified_at,published)
select p.id,12,1000,'new','subscription','verified','https://example.invalid',now(),true from public.plans p join public.isps i on i.id=p.isp_id where i.name='CI-only fixture';
insert into public.offer_revisions(plan_id,duration_months,amount_npr,eligibility,price_basis,evidence_status,source_url,verified_at,published,effective_until)
select p.id,12,1000,'new','subscription','verified','https://example.invalid',now(),true,now()-interval '1 day' from public.plans p join public.isps i on i.id=p.isp_id where i.name='CI-only fixture';
set local role netkhoj_reader;
do $$ begin
  if (select count(*) from public.offer_revisions) <> 1 then raise exception 'Published/expired visibility failure'; end if;
  if (select count(*) from public.isps) <> 1 then raise exception 'Provider visibility failure'; end if;
end $$;
reset role;
rollback;
