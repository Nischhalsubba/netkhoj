begin;
do $$ begin
 if has_table_privilege('netkhoj_account','public.customer_accounts','SELECT,INSERT,UPDATE,DELETE') or has_table_privilege('netkhoj_reader','public.customer_reviews','SELECT') or has_function_privilege('netkhoj_account','public.admin_moderate_review(bigint,integer,text,text)','EXECUTE') or has_function_privilege('netkhoj_reader','public.account_profile(text)','EXECUTE') then raise exception 'Excessive account privilege'; end if;
end $$;
grant netkhoj_account,netkhoj_admin,netkhoj_reader to current_user with set true;
set local role netkhoj_account;
do $$ declare r integer; begin
 select revision into r from public.account_save('test-a',0,'[{"id":"one","name":"First","offers":[]}]');
 if r<>1 then raise exception 'Save failed'; end if;
 if exists(select 1 from public.account_save('test-a',0,'[]')) then raise exception 'Stale sync overwritten'; end if;
 if exists(select 1 from public.account_profile('test-b')) then raise exception 'Cross-account data leaked'; end if;
 perform public.account_submit_review('test-a','WorldLink',4,'Test experience with the connection.');
end $$;
set local role netkhoj_reader;
do $$ begin if exists(select 1 from public.public_provider_reviews('WorldLink')) then raise exception 'Pending review leaked'; end if; end $$;
reset role;
set local role netkhoj_admin;
do $$ declare k text; v integer; begin
 select id,version into k,v from public.admin_pending_reviews() where provider='WorldLink';
 if k is null or not public.admin_moderate_review(k::bigint,v,'approved','ci-moderator') then raise exception 'Moderation failed'; end if;
 if public.admin_moderate_review(k::bigint,v,'rejected','ci-moderator') then raise exception 'Stale moderation accepted'; end if;
end $$;
reset role;
set local role netkhoj_reader;
do $$ begin if (select count(*) from public.public_provider_reviews('WorldLink'))<>1 then raise exception 'Published review missing'; end if; end $$;
reset role;
set local role netkhoj_account;
select public.account_delete('test-a');
reset role;
do $$ begin if exists(select 1 from public.customer_accounts where subject='test-a') or exists(select 1 from public.customer_reviews where subject='test-a') then raise exception 'Deletion failed'; end if; end $$;
rollback;
