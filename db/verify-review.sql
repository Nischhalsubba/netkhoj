-- Disposable PostgreSQL test; rolls back fixtures.
begin;
do $$ declare seed text; first_id bigint; second_id bigint; begin
 select seed_key into seed from public.offer_revisions where eligibility in ('new','renewal') and evidence_status='archived' order by id limit 1;
 if seed is null then raise exception 'Missing eligible archive fixture'; end if;
 first_id:=public.publish_reviewed_offer(seed,1000,'https://example.invalid/evidence',now(),now()+interval '1 day','Tax inclusive test','ci-test','Fixture only');
 second_id:=public.publish_reviewed_offer(seed,1100,'https://example.invalid/evidence',now(),now()+interval '2 days','Tax inclusive test','ci-test','Fixture revision');
 if (select count(*) from public.offer_revisions where published)<>1 or (select count(*) from public.offer_revisions where id=first_id and not published)<>1 or (select count(*) from public.verification_logs where offer_id in(first_id,second_id))<>2 then raise exception 'Review history failed'; end if;
 if (select count(*) from public.offer_revisions where seed_key=seed and not published and evidence_status='archived')<>1 then raise exception 'Archive modified'; end if;
 if has_function_privilege('netkhoj_reader','public.publish_reviewed_offer(text,numeric,text,timestamptz,timestamptz,text,text,text)','EXECUTE') then raise exception 'Reader can publish'; end if;
 begin
 perform public.publish_reviewed_offer(seed,1000,'https://example.invalid/evidence',now()-interval '31 days',null,'tax','ci','stale');
 raise exception using errcode='ZX001',message='Stale review accepted';
 exception when SQLSTATE 'P0001' then null; end;
end $$;
rollback;
