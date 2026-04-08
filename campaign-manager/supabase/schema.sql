-- ================================================
-- CampaignLinks — Supabase Schema
-- Run this in the Supabase SQL Editor
-- ================================================

-- Enable UUID extension (already enabled by default)
create extension if not exists "uuid-ossp";

-- ------------------------------------------------
-- Table: campaigns
-- ------------------------------------------------
create table if not exists public.campaigns (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  link        text not null,
  category    text not null,
  description text default '',
  tags        text[] default '{}',
  created_at  timestamptz not null default now(),
  created_by  uuid references auth.users(id) on delete cascade
);

-- Index for fast user-scoped queries
create index if not exists campaigns_created_by_idx on public.campaigns(created_by);
create index if not exists campaigns_category_idx   on public.campaigns(category);

-- ------------------------------------------------
-- Row Level Security (RLS)
-- ------------------------------------------------
alter table public.campaigns enable row level security;

-- Users can only see their own campaigns
create policy "Users can view own campaigns"
  on public.campaigns for select
  using (auth.uid() = created_by);

-- Users can insert their own campaigns
create policy "Users can insert own campaigns"
  on public.campaigns for insert
  with check (auth.uid() = created_by);

-- Users can update their own campaigns
create policy "Users can update own campaigns"
  on public.campaigns for update
  using (auth.uid() = created_by);

-- Users can delete their own campaigns
create policy "Users can delete own campaigns"
  on public.campaigns for delete
  using (auth.uid() = created_by);
