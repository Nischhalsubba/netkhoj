-- Dedicated preview database only, after 003. Admin application role is separate from owner and reader.
begin;
create role netkhoj_admin nologin nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
grant usage on schema public to netkhoj_admin;
create or replace function public.publish_reviewed_offer(p_seed_key text,p_amount numeric,p_source text,p_verified_at timestamptz,p_expires timestamptz,p_tax_basis text,p_reviewer text,p_notes text)
returns bigint language plpgsql security invoker set search_path=pg_catalog,public as $$
declare original public.offer_revisions%rowtype; new_id bigint;
begin
 if p_amount is null or p_amount<0 or p_amount>9999999999.99 or p_source is null or p_source !~ '^https://[^[:space:]]+$' or p_verified_at is null or p_verified_at>now() or p_verified_at<now()-interval '30 days' or (p_expires is null or p_expires<=now() or p_expires>p_verified_at+interval '30 days') or p_tax_basis is distinct from 'tax inclusive' or nullif(btrim(p_reviewer),'') is null or nullif(btrim(p_notes),'') is null then raise exception 'Invalid review evidence'; end if;
 select * into strict original from public.offer_revisions where seed_key=p_seed_key and evidence_status in ('archived','archived calculated','draft') and not published;
 if original.eligibility='unspecified' then raise exception 'Confirm customer eligibility before publication'; end if;
 perform 1 from public.plans where id=original.plan_id for update;
 update public.offer_revisions set published=false,effective_until=least(coalesce(effective_until,now()),now()) where plan_id=original.plan_id and duration_months=original.duration_months and eligibility=original.eligibility and price_basis=original.price_basis and published;
 insert into public.offer_revisions(plan_id,duration_months,amount_npr,eligibility,price_basis,evidence_status,source_url,snapshot_date,verified_at,effective_from,effective_until,tax_basis,notes,published)
 values(original.plan_id,original.duration_months,p_amount,original.eligibility,original.price_basis,'verified',p_source,p_verified_at::date,p_verified_at,now(),p_expires,p_tax_basis,p_notes,true) returning id into new_id;
 update public.isps set approved=true where id=(select isp_id from public.plans where id=original.plan_id);
 insert into public.verification_logs(offer_id,reviewer_subject,decision,notes) values(new_id,p_reviewer,'publish',p_notes);
 return new_id;
end $$;

create function public.admin_list_offers(p_limit integer,p_offset integer)
returns table(seed_key text,provider text,official_url text,speed integer,variant text,months integer,amount numeric,eligibility text,basis text,status text,source text,notes text)
language sql security definer set search_path=pg_catalog,public as $$
 select r.seed_key,i.name,i.official_url,p.download_mbps,p.variant,r.duration_months,r.amount_npr,r.eligibility,r.price_basis,r.evidence_status,r.source_url,r.notes
 from public.offer_revisions r join public.plans p on p.id=r.plan_id join public.isps i on i.id=p.isp_id
 where r.seed_key is not null and r.evidence_status in ('archived','archived calculated','draft') and not r.published
 order by r.id desc limit greatest(1,least(coalesce(p_limit,50),51)) offset greatest(0,least(coalesce(p_offset,0),10000))
$$;
create function public.admin_create_draft(p_provider text,p_official text,p_speed integer,p_variant text,p_months integer,p_amount numeric,p_eligibility text,p_basis text,p_source text,p_notes text,p_actor text)
returns text language plpgsql security definer set search_path=pg_catalog,public as $$
declare isp bigint; plan bigint; offer bigint; key text;
begin
 if p_provider is null or length(btrim(p_provider)) not between 1 and 120 or p_official is null or p_official !~ '^https://[^[:space:]]+$' or length(p_official)>2048 or p_source is null or p_source !~ '^https://[^[:space:]]+$' or length(p_source)>2048 or p_speed is null or p_speed not between 1 and 100000 or p_months is null or p_months not between 1 and 120 or p_variant is null or length(btrim(p_variant)) not between 1 and 120 or (p_amount is not null and (p_amount<0 or p_amount>9999999999.99 or round(p_amount,2)<>p_amount)) or p_eligibility is null or p_eligibility not in ('new','renewal','unspecified') or p_basis is null or p_basis not in ('subscription','new connection total') or p_notes is null or length(btrim(p_notes)) not between 1 and 1000 or p_actor is null or length(btrim(p_actor)) not between 1 and 200 then raise exception 'Invalid draft evidence'; end if;
 insert into public.isps(name,official_url) values(btrim(p_provider),p_official) on conflict(name) do nothing;
 select id into strict isp from public.isps where name=btrim(p_provider) and official_url=p_official;
 insert into public.plans(isp_id,download_mbps,variant) values(isp,p_speed,btrim(p_variant)) on conflict(isp_id,download_mbps,variant) do nothing;
 select id into strict plan from public.plans where isp_id=isp and download_mbps=p_speed and variant=btrim(p_variant);
 key:='d-'||gen_random_uuid()::text;
 insert into public.offer_revisions(seed_key,plan_id,duration_months,amount_npr,eligibility,price_basis,evidence_status,source_url,notes,published)
 values(key,plan,p_months,p_amount,p_eligibility,p_basis,'draft',p_source,p_notes,false) returning id into offer;
 insert into public.verification_logs(offer_id,reviewer_subject,decision,notes) values(offer,p_actor,'draft','Draft created');
 return key;
end $$;
create function public.admin_publish_offer(p_seed text,p_amount numeric,p_source text,p_verified timestamptz,p_expires timestamptz,p_tax text,p_actor text,p_notes text)
returns bigint language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 if p_amount is null or round(p_amount,2)<>p_amount or length(p_source)>2048 or length(p_actor)>200 or length(p_tax)>200 or length(p_notes)>1000 then raise exception 'Invalid review evidence'; end if;
 return public.publish_reviewed_offer(p_seed,p_amount,p_source,p_verified,p_expires,p_tax,p_actor,p_notes);
end $$;
revoke all on function public.admin_list_offers(integer,integer),public.admin_create_draft(text,text,integer,text,integer,numeric,text,text,text,text,text),public.admin_publish_offer(text,numeric,text,timestamptz,timestamptz,text,text,text) from public;
grant execute on function public.admin_list_offers(integer,integer),public.admin_create_draft(text,text,integer,text,integer,numeric,text,text,text,text,text),public.admin_publish_offer(text,numeric,text,timestamptz,timestamptz,text,text,text) to netkhoj_admin;
commit;
