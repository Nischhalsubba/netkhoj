-- Prepared migration ONLY. Apply after 005/006 in dedicated DB, after review.
begin;
create table public.community_reports (
 id bigint generated always as identity primary key,
 subject text not null references public.customer_accounts(subject) on delete cascade,
 isp_id bigint not null references public.isps(id),
 district text not null check(district in ('Achham','Arghakhanchi','Baglung','Baitadi','Bajhang','Bajura','Banke','Bara','Bardiya','Bhaktapur','Bhojpur','Chitwan','Dadeldhura','Dailekh','Dang','Darchula','Dhading','Dhankuta','Dhanusha','Dolakha','Dolpa','Doti','Gorkha','Gulmi','Humla','Ilam','Jajarkot','Jhapa','Jumla','Kailali','Kalikot','Kanchanpur','Kapilbastu','Kaski','Kathmandu','Kavrepalanchok','Khotang','Lalitpur','Lamjung','Mahottari','Makwanpur','Manang','Morang','Mugu','Mustang','Myagdi','Nawalparasi East','Nawalparasi West','Nuwakot','Okhaldhunga','Pachthar','Palpa','Parbat','Parsa','Pyuthan','Ramechhap','Rasuwa','Rautahat','Rolpa','Rukum East','Rukum West','Rupandehi','Salyan','Sankhuwasabha','Saptari','Sarlahi','Sindhuli','Sindhupalchok','Siraha','Solukhumbu','Sunsari','Surkhet','Syangja','Tanahu','Taplejung','Terhathum','Udayapur')),
 kind text not null check(kind in ('coverage-question','service-available','outage')),
 state text not null default 'pending' check(state in ('pending','approved','rejected')),
 created_at timestamptz not null default now(),
 report_day date not null default (now() at time zone 'UTC')::date,
 reviewed_at timestamptz,
 moderator text,
 unique(subject,isp_id,district,kind,report_day)
);
alter table public.community_reports enable row level security;
revoke all on public.community_reports from public,netkhoj_reader,netkhoj_admin,netkhoj_account;
create index on public.community_reports(subject,report_day);
create index on public.community_reports(state,created_at);
create function public.community_submit(p_subject text,p_provider text,p_district text,p_kind text) returns text
language plpgsql security definer set search_path=pg_catalog,public as $$
declare provider_id bigint; result bigint;
begin
 if p_subject is null or length(p_subject) not between 1 and 200 then raise exception 'Invalid subject'; end if;
 perform pg_advisory_xact_lock(hashtextextended(p_subject,72319));
 if (select count(*) from public.community_reports where subject=p_subject and report_day=(now() at time zone 'UTC')::date)>=5 then raise exception 'Daily report limit'; end if;
 select id into strict provider_id from public.isps where name=p_provider;
 insert into public.customer_accounts(subject) values(p_subject) on conflict(subject) do nothing;
 insert into public.community_reports(subject,isp_id,district,kind) values(p_subject,provider_id,p_district,p_kind) returning id into result;
 return result::text;
end $$;
create function public.community_pending() returns table(id text,provider text,district text,kind text,created_at timestamptz)
language sql security definer set search_path=pg_catalog,public as $$
 select r.id::text,i.name,r.district,r.kind,r.created_at from public.community_reports r join public.isps i on i.id=r.isp_id where r.state='pending' order by r.created_at,r.id limit 50
$$;
create function public.community_decide(p_id bigint,p_decision text,p_actor text) returns boolean
language plpgsql security definer set search_path=pg_catalog,public as $$
begin
 if p_decision is null or p_decision not in ('approved','rejected') or p_actor is null or length(p_actor) not between 1 and 200 then raise exception 'Invalid decision'; end if;
 update public.community_reports set state=p_decision,reviewed_at=now(),moderator=p_actor where id=p_id and state='pending';
 return found;
end $$;
-- Aggregate distinct accounts only, minimum three. No individual records, subject or exact timestamp returned.
create function public.community_summary(p_district text) returns table(provider text,district text,kind text,accounts bigint)
language sql security definer set search_path=pg_catalog,public as $$
 select i.name,r.district,r.kind,count(distinct r.subject) from public.community_reports r join public.isps i on i.id=r.isp_id
 where r.state='approved' and r.district=p_district and r.created_at>=now()-interval '7 days' group by i.name,r.district,r.kind having count(distinct r.subject)>=3 order by i.name,r.kind limit 300
$$;
revoke all on function public.community_submit(text,text,text,text),public.community_pending(),public.community_decide(bigint,text,text),public.community_summary(text) from public;
grant execute on function public.community_submit(text,text,text,text) to netkhoj_account;
grant execute on function public.community_pending(),public.community_decide(bigint,text,text) to netkhoj_admin;
grant execute on function public.community_summary(text) to netkhoj_reader;
commit;
