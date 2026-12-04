-- Account data and reviews; dedicated database only, after migration 004.
begin;
create role netkhoj_account nologin nosuperuser nocreatedb nocreaterole noreplication nobypassrls;
grant usage on schema public to netkhoj_account;
create table public.customer_accounts (
 subject text primary key check(length(subject) between 1 and 200),
 revision integer not null default 0 check(revision>=0),
 comparisons jsonb not null default '[]'::jsonb check(jsonb_typeof(comparisons)='array' and jsonb_array_length(comparisons)<=20 and octet_length(comparisons::text)<=150000),
 updated_at timestamptz not null default now()
);
create table public.customer_reviews (
 id bigint generated always as identity primary key,
 subject text not null references public.customer_accounts(subject) on delete cascade,
 isp_id bigint not null references public.isps(id),
 rating integer not null check(rating between 1 and 5),
 comment text not null check(length(btrim(comment)) between 20 and 1000),
 state text not null default 'pending' check(state in ('pending','approved','rejected')),
 version integer not null default 1 check(version>0),
 created_at timestamptz not null default now(),
 published_at timestamptz,
 moderator text,
 unique(subject,isp_id)
);
create index on public.customer_reviews(state,created_at);
create index on public.customer_reviews(isp_id,state,published_at);
alter table public.customer_accounts enable row level security;
alter table public.customer_reviews enable row level security;
revoke all on public.customer_accounts,public.customer_reviews from public,netkhoj_reader,netkhoj_admin,netkhoj_account;
-- No direct table access for runtime roles. Trusted Worker authenticates and binds subject.
create function public.account_profile(p_subject text) returns table(revision integer,comparisons jsonb)
language sql security definer set search_path=pg_catalog,public as $$
 select a.revision,a.comparisons from public.customer_accounts a where a.subject=p_subject
$$;
create function public.account_save(p_subject text,p_revision integer,p_comparisons jsonb) returns table(revision integer)
language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 if p_subject is null or length(p_subject) not between 1 and 200 or p_revision is null or p_revision<0 or p_revision>=2147483647 or p_comparisons is null or jsonb_typeof(p_comparisons)<>'array' or jsonb_array_length(p_comparisons)>20 or octet_length(p_comparisons::text)>150000 then raise exception 'Invalid account data'; end if;
 if exists(select 1 from jsonb_array_elements(p_comparisons) v where jsonb_typeof(v)<>'object' or v->>'id' is null or v->>'name' is null or jsonb_typeof(v->'offers') is distinct from 'array') then raise exception 'Invalid comparison'; end if;
 insert into public.customer_accounts(subject) values(p_subject) on conflict(subject) do nothing;
 return query update public.customer_accounts a set comparisons=p_comparisons,revision=a.revision+1,updated_at=now() where a.subject=p_subject and a.revision=p_revision returning a.revision;
end $$;
create function public.account_delete(p_subject text) returns void language sql security definer set search_path=pg_catalog,public as $$
 delete from public.customer_accounts where subject=p_subject
$$;
create function public.account_submit_review(p_subject text,p_provider text,p_rating integer,p_comment text) returns bigint
language plpgsql security definer set search_path=pg_catalog,public as $$
declare provider_id bigint; result bigint;
begin
 if p_subject is null or length(p_subject) not between 1 and 200 or p_rating is null or p_rating not between 1 and 5 or p_comment is null or length(btrim(p_comment)) not between 20 and 1000 then raise exception 'Invalid review'; end if;
 select i.id into strict provider_id from public.isps i where i.name=p_provider;
 insert into public.customer_accounts(subject) values(p_subject) on conflict(subject) do nothing;
 insert into public.customer_reviews(subject,isp_id,rating,comment) values(p_subject,provider_id,p_rating,btrim(p_comment))
 on conflict(subject,isp_id) do update set rating=excluded.rating,comment=excluded.comment,state='pending',version=customer_reviews.version+1,created_at=now(),published_at=null,moderator=null returning id into result;
 return result;
end $$;
create function public.public_provider_reviews(p_provider text) returns table(rating integer,comment text,published_at timestamptz)
language sql security definer set search_path=pg_catalog,public as $$
 select r.rating,r.comment,r.published_at from public.customer_reviews r join public.isps i on i.id=r.isp_id where i.name=p_provider and r.state='approved' and r.published_at is not null order by r.published_at desc,r.id desc limit 50
$$;
create function public.admin_pending_reviews() returns table(id text,version integer,provider text,rating integer,comment text,created_at timestamptz)
language sql security definer set search_path=pg_catalog,public as $$
 select r.id::text,r.version,i.name,r.rating,r.comment,r.created_at from public.customer_reviews r join public.isps i on i.id=r.isp_id where r.state='pending' order by r.created_at,r.id limit 50
$$;
create function public.admin_moderate_review(p_id bigint,p_version integer,p_state text,p_actor text) returns boolean
language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 if p_state is null or p_state not in ('approved','rejected') or p_actor is null or length(p_actor) not between 1 and 200 then raise exception 'Invalid moderation'; end if;
 update public.customer_reviews set state=p_state,published_at=case when p_state='approved' then now() else null end,moderator=p_actor,version=version+1 where id=p_id and version=p_version and state='pending';
 return found;
end $$;
revoke all on function public.account_profile(text),public.account_save(text,integer,jsonb),public.account_delete(text),public.account_submit_review(text,text,integer,text),public.public_provider_reviews(text),public.admin_pending_reviews(),public.admin_moderate_review(bigint,integer,text,text) from public;
grant execute on function public.account_profile(text),public.account_save(text,integer,jsonb),public.account_delete(text),public.account_submit_review(text,text,integer,text) to netkhoj_account;
grant execute on function public.public_provider_reviews(text) to netkhoj_reader;
grant execute on function public.admin_pending_reviews(),public.admin_moderate_review(bigint,integer,text,text) to netkhoj_admin;
commit;
