-- Run this in the Supabase SQL editor for your project.

create extension if not exists "pgcrypto";

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text unique not null,
  created_at timestamptz default now()
);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  title text default 'Untitled document',
  content text default '',
  attachment_url text,
  owner_id uuid not null references users(id) on delete cascade,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists document_shares (
  document_id uuid not null references documents(id) on delete cascade,
  user_id uuid not null references users(id) on delete cascade,
  created_at timestamptz default now(),
  primary key (document_id, user_id)
);

-- public storage bucket for uploaded files
insert into storage.buckets (id, name, public)
values ('uploads', 'uploads', true)
on conflict (id) do nothing;

-- Note: the API uses the service_role key server-side, which bypasses
-- row level security, so no RLS policies are required for this scope.
