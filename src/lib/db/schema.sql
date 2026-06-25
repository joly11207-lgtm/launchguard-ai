-- LaunchGuard AI — Supabase Database Schema
-- Run this in the Supabase SQL editor to set up your production database.

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Users table (extends Supabase auth.users)
create table if not exists public.users (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  full_name text,
  avatar_url text,
  created_at timestamptz default now() not null,
  updated_at timestamptz default now() not null
);

alter table public.users enable row level security;

create policy "Users can view own profile"
  on public.users for select
  using (auth.uid() = id);

create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

-- Reports table
create table if not exists public.reports (
  id text primary key,
  user_id uuid references public.users(id) on delete set null,
  workflow_id text not null,
  workflow_name text not null,
  product_name text,
  business_idea text not null,
  target_market text not null,
  target_audience text not null,
  selected_agent_ids text[] not null default '{}',
  overall_score integer not null check (overall_score >= 0 and overall_score <= 100),
  verdict text not null check (verdict in ('ready', 'caution', 'high-risk')),
  executive_summary text not null,
  recommendations text[] not null default '{}',
  next_actions text[] not null default '{}',
  disclaimer text not null,
  created_at timestamptz default now() not null,
  completed_at timestamptz not null
);

alter table public.reports enable row level security;

create policy "Reports are publicly readable"
  on public.reports for select
  using (true);

create policy "Authenticated users can create reports"
  on public.reports for insert
  with check (auth.uid() = user_id or user_id is null);

create policy "Users can delete own reports"
  on public.reports for delete
  using (auth.uid() = user_id);

-- Agent Results table
create table if not exists public.agent_results (
  id uuid default uuid_generate_v4() primary key,
  report_id text references public.reports(id) on delete cascade not null,
  agent_id text not null,
  agent_name text not null,
  score integer not null check (score >= 0 and score <= 100),
  status text not null check (status in ('pass', 'warning', 'fail', 'pending', 'skipped')),
  summary text not null,
  evidence jsonb not null default '[]',
  risks text[] not null default '{}',
  recommendations text[] not null default '{}',
  metadata jsonb,
  executed_at timestamptz not null,
  duration_ms integer not null,
  created_at timestamptz default now() not null
);

alter table public.agent_results enable row level security;

create policy "Agent results are publicly readable"
  on public.agent_results for select
  using (true);

create policy "Agent results can be inserted with report"
  on public.agent_results for insert
  with check (true);

-- Indexes for performance
create index if not exists reports_user_id_idx on public.reports(user_id);
create index if not exists reports_created_at_idx on public.reports(created_at desc);
create index if not exists reports_verdict_idx on public.reports(verdict);
create index if not exists agent_results_report_id_idx on public.agent_results(report_id);

-- Views
create or replace view public.report_summaries as
  select
    r.id,
    r.user_id,
    r.workflow_name,
    r.product_name,
    r.business_idea,
    r.overall_score,
    r.verdict,
    r.created_at,
    count(ar.id) as agent_count
  from public.reports r
  left join public.agent_results ar on ar.report_id = r.id
  group by r.id;

-- Updated at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger users_updated_at
  before update on public.users
  for each row execute procedure public.handle_updated_at();
