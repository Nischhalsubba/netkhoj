begin;
do $$ begin
 if has_function_privilege('netkhoj_reader','public.admin_publish(bigint,numeric,text,timestamptz,timestamptz,text,text,text)','EXECUTE') or has_table_privilege('netkhoj_editor','public.offer_revisions','INSERT,UPDATE,DELETE,SELECT') then raise exception 'Excess privilege'; end if;
end $$;
grant netkhoj_editor to current_user with set true;
set local role netkhoj_editor;
do $$ declare draft_id bigint; new_id bigint; begin
 draft_id:=public.admin_create_draft('11111111-1111-4111-8111-111111111111','Admin fixture','https://example.invalid',200,'Internet',12,'new','subscription',12000,'https://example.invalid/offer','ci-admin');
 if not exists(select 1 from public.admin_queue(0) where id=draft_id::text and status='draft' and not published) then raise exception 'Draft missing'; end if;
 begin
  perform public.admin_publish(draft_id,12000,'https://example.invalid/offer',now(),now()+interval '31 days','tax inclusive','ci-admin','Fixture');
  raise exception using errcode='ZX001',message='Invalid expiry accepted';
 exception when sqlstate 'P0001' then null; end;
 new_id:=public.admin_publish(draft_id,12500,'https://example.invalid/offer',now(),now()+interval '7 days','tax inclusive','ci-admin','Fixture');
 if not exists(select 1 from public.admin_queue(0) where id=new_id::text and published and status='verified') then raise exception 'Publish missing'; end if;
end $$;
reset role;
do $$ begin
 if (select count(*) from public.verification_logs where reviewer_subject='ci-admin')<>2 then raise exception 'Audit missing'; end if;
 if (select count(*) from public.offer_revisions where seed_key='draft-11111111-1111-4111-8111-111111111111' and not published and evidence_status='draft')<>1 then raise exception 'Original changed'; end if;
end $$;
rollback;
