-- Least-privilege admin RPCs. Apply after 003 on the dedicated database.
begin;
create role netkhoj_editor nologin nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
grant usage on schema public to netkhoj_editor;
create function public.admin_queue(p_offset integer)
returns table(id text,provider text,speed integer,variant text,months integer,eligibility text,basis text,amount numeric,source text,status text,published boolean)
language sql security definer set search_path=pg_catalog,public as $$
select r.id::text,i.name,p.download_mbps,p.variant,r.duration_months,r.eligibility,r.price_basis,r.amount_npr,r.source_url,r.evidence_status,r.published
from public.offer_revisions r join public.plans p on p.id=r.plan_id join public.isps i on i.id=p.isp_id
order by case when r.evidence_status='draft' then 0 when r.published then 1 else 2 end,r.id desc limit 101 offset greatest(0,least(p_offset,10000))
$$;
create function public.admin_create_draft(p_key text,p_provider text,p_provider_url text,p_speed integer,p_variant text,p_months integer,p_eligibility text,p_basis text,p_amount numeric,p_source text,p_actor text)
returns bigint language plpgsql security definer set search_path=pg_catalog,public as $$
declare provider_id bigint; plan_id_value bigint; result_id bigint;
begin
 if p_key is null or p_key !~ '^[a-f0-9-]{36}$' or nullif(btrim(p_provider),'') is null or length(p_provider)>120 or p_provider_url is null or p_provider_url !~ '^https://[^[:space:]]+$' or length(p_provider_url)>2048 or p_speed is null or p_speed not between 1 and 100000 or nullif(btrim(p_variant),'') is null or length(p_variant)>120 or p_months is null or p_months not between 1 and 120 or p_eligibility is null or p_eligibility not in ('new','renewal') or p_basis is null or p_basis not in ('subscription','new connection total') or p_amount is null or p_amount<0 or p_amount>9999999999.99 or p_amount<>round(p_amount,2) or p_source is null or p_source !~ '^https://[^[:space:]]+$' or length(p_source)>2048 or nullif(btrim(p_actor),'') is null then raise exception 'Invalid draft'; end if;
 insert into public.isps(name,official_url) values(btrim(p_provider),p_provider_url) on conflict(name) do nothing;
 select i.id into strict provider_id from public.isps i where i.name=btrim(p_provider) and i.official_url=p_provider_url;
 insert into public.plans(isp_id,download_mbps,variant) values(provider_id,p_speed,btrim(p_variant)) on conflict(isp_id,download_mbps,variant) do nothing;
 select p.id into strict plan_id_value from public.plans p where p.isp_id=provider_id and p.download_mbps=p_speed and p.variant=btrim(p_variant);
 insert into public.offer_revisions(seed_key,plan_id,duration_months,amount_npr,eligibility,price_basis,evidence_status,source_url,published) values('draft-'||p_key,plan_id_value,p_months,p_amount,p_eligibility,p_basis,'draft',p_source,false) returning id into result_id;
 insert into public.verification_logs(offer_id,reviewer_subject,decision,notes) values(result_id,p_actor,'create_draft','Unpublished draft');
 return result_id;
end $$;
create function public.admin_publish(p_id bigint,p_amount numeric,p_source text,p_verified timestamptz,p_expires timestamptz,p_tax text,p_actor text,p_note text)
returns bigint language plpgsql security definer set search_path=pg_catalog,public as $$
declare original public.offer_revisions%rowtype; result_id bigint;
begin
 if p_amount is null or p_amount<0 or p_amount>9999999999.99 or p_amount<>round(p_amount,2) or p_source is null or p_source !~ '^https://[^[:space:]]+$' or length(p_source)>2048 or p_verified is null or p_verified>now() or p_verified<now()-interval '30 days' or p_expires is null or p_expires<=now() or p_expires>p_verified+interval '30 days' or p_tax is distinct from 'tax inclusive' or nullif(btrim(p_actor),'') is null or nullif(btrim(p_note),'') is null or length(p_note)>500 then raise exception 'Invalid evidence'; end if;
 select * into strict original from public.offer_revisions where id=p_id and evidence_status in ('archived','archived calculated','draft','verified');
 if original.eligibility not in ('new','renewal') then raise exception 'Unknown eligibility; create a confirmed draft'; end if;
 perform 1 from public.plans where id=original.plan_id for update;
 update public.offer_revisions set published=false,effective_until=least(coalesce(effective_until,now()),now()) where plan_id=original.plan_id and duration_months=original.duration_months and eligibility=original.eligibility and price_basis=original.price_basis and published;
 insert into public.offer_revisions(plan_id,duration_months,amount_npr,eligibility,price_basis,evidence_status,source_url,snapshot_date,verified_at,effective_from,effective_until,tax_basis,notes,published)
 values(original.plan_id,original.duration_months,p_amount,original.eligibility,original.price_basis,'verified',p_source,p_verified::date,p_verified,now(),p_expires,p_tax,btrim(p_note),true) returning id into result_id;
 update public.isps set approved=true where id=(select isp_id from public.plans where id=original.plan_id);
 insert into public.verification_logs(offer_id,reviewer_subject,decision,notes) values(result_id,p_actor,'publish','Explicit evidence confirmation');
 return result_id;
end $$;
revoke all on function public.admin_queue(integer),public.admin_create_draft(text,text,text,integer,text,integer,text,text,numeric,text,text),public.admin_publish(bigint,numeric,text,timestamptz,timestamptz,text,text,text) from public;
grant execute on function public.admin_queue(integer),public.admin_create_draft(text,text,text,integer,text,integer,text,text,numeric,text,text),public.admin_publish(bigint,numeric,text,timestamptz,timestamptz,text,text,text) to netkhoj_editor;
commit;
