-- Prepared migration; not applied. Run only in a dedicated NetKhoj project.
begin;
create table public.isps (id bigint generated always as identity primary key, name text not null unique, official_url text not null, coverage_leads text, fup_notes text, approved boolean not null default false);
create table public.plans (id bigint generated always as identity primary key, isp_id bigint not null references public.isps(id), download_mbps integer not null check(download_mbps>0), upload_mbps integer check(upload_mbps>0), variant text not null, unique(isp_id,download_mbps,variant));
create table public.offer_revisions (id bigint generated always as identity primary key, seed_key text unique, plan_id bigint not null references public.plans(id), duration_months integer not null check(duration_months>0), amount_npr numeric(12,2) check(amount_npr>=0), eligibility text not null check(eligibility in ('new','renewal','unspecified')), price_basis text not null check(price_basis in ('subscription','new connection total')), evidence_status text not null check(evidence_status in ('archived','archived calculated','draft','verified','expired')), source_url text not null, snapshot_date date, verified_at timestamptz, effective_from timestamptz, effective_until timestamptz, tax_basis text, notes text, published boolean not null default false, created_at timestamptz not null default now(), check(not published or (evidence_status='verified' and verified_at is not null and amount_npr is not null)));
create table public.connection_fees (id bigint generated always as identity primary key, offer_id bigint not null references public.offer_revisions(id), fee_type text not null, amount_npr numeric(12,2) check(amount_npr>=0), refundable boolean, included_in_offer boolean, source_url text not null);
create table public.coverage_evidence (id bigint generated always as identity primary key, isp_id bigint not null references public.isps(id), area text not null, evidence_type text not null, source_url text not null, observed_at timestamptz, confirmed_address boolean not null default false);
create table public.verification_logs (id bigint generated always as identity primary key, offer_id bigint not null references public.offer_revisions(id), reviewer uuid references auth.users(id), decision text not null, notes text, created_at timestamptz not null default now());
create index on public.offer_revisions(plan_id,duration_months,eligibility);
create index on public.plans(isp_id,download_mbps);
alter table public.isps enable row level security;
alter table public.plans enable row level security;
alter table public.offer_revisions enable row level security;
alter table public.connection_fees enable row level security;
alter table public.coverage_evidence enable row level security;
alter table public.verification_logs enable row level security;
create policy public_approved_isps on public.isps for select to anon,authenticated using(approved);
create policy public_approved_plans on public.plans for select to anon,authenticated using(exists(select 1 from public.isps i where i.id=isp_id and i.approved));
create policy public_verified_offers on public.offer_revisions for select to anon,authenticated using(published and evidence_status='verified' and (effective_from is null or effective_from<=now()) and (effective_until is null or effective_until>now()) and exists(select 1 from public.plans p join public.isps i on i.id=p.isp_id where p.id=plan_id and i.approved));
-- No client write policies. Trusted server/admin workflow must authenticate and authorize writes.
commit;
