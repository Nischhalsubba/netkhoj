-- New admin workflow; apply separately after 001 and 002. Never run as public reader.
begin;
create unique index one_published_offer_per_identity on public.offer_revisions(plan_id,duration_months,eligibility,price_basis) where published;
create function public.publish_reviewed_offer(p_seed_key text,p_amount numeric,p_source text,p_verified_at timestamptz,p_expires timestamptz,p_tax_basis text,p_reviewer text,p_notes text)
returns bigint language plpgsql security invoker set search_path=pg_catalog,public as $$
declare original public.offer_revisions%rowtype; new_id bigint;
begin
 if p_amount is null or p_amount<0 or p_amount>9999999999.99 or p_source is null or p_source !~ '^https://[^[:space:]]+$' or p_verified_at is null or p_verified_at>now() or p_verified_at<now()-interval '30 days' or (p_expires is not null and p_expires<=now()) or nullif(btrim(p_tax_basis),'') is null or nullif(btrim(p_reviewer),'') is null or nullif(btrim(p_notes),'') is null then raise exception 'Invalid review evidence'; end if;
 select * into strict original from public.offer_revisions where seed_key=p_seed_key and evidence_status in ('archived','archived calculated') and not published;
 if original.eligibility='unspecified' then raise exception 'Confirm customer eligibility before publication'; end if;
 perform 1 from public.plans where id=original.plan_id for update;
 update public.offer_revisions set published=false,effective_until=least(coalesce(effective_until,now()),now()) where plan_id=original.plan_id and duration_months=original.duration_months and eligibility=original.eligibility and price_basis=original.price_basis and published;
 insert into public.offer_revisions(plan_id,duration_months,amount_npr,eligibility,price_basis,evidence_status,source_url,snapshot_date,verified_at,effective_from,effective_until,tax_basis,notes,published)
 values(original.plan_id,original.duration_months,p_amount,original.eligibility,original.price_basis,'verified',p_source,p_verified_at::date,p_verified_at,now(),p_expires,p_tax_basis,p_notes,true) returning id into new_id;
 update public.isps set approved=true where id=(select isp_id from public.plans where id=original.plan_id);
 insert into public.verification_logs(offer_id,reviewer_subject,decision,notes) values(new_id,p_reviewer,'publish',p_notes);
 return new_id;
end $$;
revoke all on function public.publish_reviewed_offer(text,numeric,text,timestamptz,timestamptz,text,text,text) from public;
commit;
