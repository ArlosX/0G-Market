-- 0G Predictions — Supabase schema.
-- Run in the Supabase SQL editor. All access goes through the server with the
-- service-role key, so row-level security stays OFF on these tables.

create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  auth_id uuid unique,
  username text unique not null,
  email text unique,
  avatar_url text,
  wallet_address text,
  total_points integer not null default 500,   -- signup bonus
  streak_count integer not null default 0,
  last_predict_date date,
  referred_by text,                              -- referrer username
  created_at timestamptz not null default now()
);

create table if not exists rounds (
  id uuid primary key default gen_random_uuid(),
  market_symbol text not null,
  open_price numeric,
  close_price numeric,
  opens_at timestamptz not null,
  closes_at timestamptz not null,
  status text not null default 'open'            -- open | settling | closed
);

create table if not exists predictions (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  market_symbol text not null,
  direction text not null,                       -- up | down
  stake_points integer not null,
  round_id uuid references rounds(id),
  status text not null default 'open',           -- open | won | lost
  reward_points integer,
  created_at timestamptz not null default now(),
  settled_at timestamptz
);

create table if not exists referrals (
  id uuid primary key default gen_random_uuid(),
  referrer_username text not null,
  referred_username text not null unique,
  status text not null default 'pending',        -- pending | active
  activated_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists referral_earnings (
  id uuid primary key default gen_random_uuid(),
  earner_username text not null,
  source_username text not null,
  level integer not null,                        -- 1 or 2
  points integer not null,
  created_at timestamptz not null default now()
);

create table if not exists agent_memory (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  storage_ref text,                              -- 0G Storage ref (phase 3)
  summary text,
  updated_at timestamptz not null default now()
);

-- One wallet per account (NULLs allowed, only non-null values must be unique).
create unique index if not exists uq_users_wallet
  on users(wallet_address) where wallet_address is not null;

create index if not exists idx_predictions_username on predictions(username);
create index if not exists idx_predictions_round on predictions(round_id);
create index if not exists idx_rounds_status on rounds(status);

-- All access is server-side with the service-role key. Make sure that role can
-- read/write these tables (and future ones in this schema).
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;
grant all privileges on all sequences in schema public to service_role;
alter default privileges in schema public grant all on tables to service_role;
alter default privileges in schema public grant all on sequences to service_role;
