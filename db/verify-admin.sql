begin;
grant netkhoj_admin to current_user with set true;
set local role netkhoj_admin;
do $$ declare draft text; rev bigint; begin
 if has_table_privilege(current_user,'public.offer_revisions','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege(current_user,'public.verification_logs','SELECT') then raise exception 'Excessive admin grants'; end if;
 if (select count(*) from public.admin_list_offers(51,0))<>51 then raise exception 'Queue pagination failed'; end if;
 draft:=public.admin_create_draft('CI Provider','https://example.invalid/',100,'Fiber',12,null,'new','subscription','https://example.invalid/evidence','Test evidence','test-admin');
 if not exists(select 1 from public.admin_list_offers(51,0) where seed_key=draft and status='draft' and amount is null) then raise exception 'Draft not listed'; end if;
 begin
  perform public.admin_publish_offer(draft,0,'https://example.invalid/evidence',now(),now()+interval '31 days','tax inclusive','test-admin','Fixture only');
  raise exception using errcode='ZX001',message='Long expiry accepted';
 exception when sqlstate 'P0001' then null; end;
 begin
  perform public.admin_publish_offer(draft,0,'https://example.invalid/evidence',now(),now()+interval '1 day','Unknown','test-admin','Fixture only');
  raise exception using errcode='ZX002',message='Unknown taxes accepted';
 exception when sqlstate 'P0001' then null; end;
 rev:=public.admin_publish_offer(draft,0,'https://example.invalid/evidence',now(),now()+interval '1 day','tax inclusive','test-admin','Fixture only');
 if rev is null then raise exception 'Publish failed'; end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from public.offer_revisions where published)<>1 or (select count(*) from public.verification_logs where reviewer_subject='test-admin')<>2 then raise exception 'Missing revision or audit'; end if;
 if has_function_privilege('netkhoj_reader','public.admin_publish_offer(text,numeric,text,timestamptz,timestamptz,text,text,text)','EXECUTE') or has_function_privilege('netkhoj_reader','public.admin_list_offers(integer,integer)','EXECUTE') then raise exception 'Public reader can access admin functions'; end if;
end $$;
rollback;
