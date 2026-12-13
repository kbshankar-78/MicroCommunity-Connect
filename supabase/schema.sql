-- MCConnect Supabase Database Schema (PostgreSQL + PostGIS-ready Lat/Lng)

create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  username text unique not null,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.communities (
  id uuid default gen_random_uuid() primary key,
  owner_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  category text not null,
  description text not null,
  members_info text,
  contact_details text,
  location_text text not null,
  latitude double precision not null,
  longitude double precision not null,
  interested_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.videos (
  id uuid default gen_random_uuid() primary key,
  community_id uuid references public.communities(id) on delete cascade not null,
  title text not null,
  description text,
  orientation text check (orientation in ('landscape', 'portrait')) not null default 'landscape',
  video_url text,
  thumbnail_theme text,
  duration text default '04:20',
  views integer default 0,
  rating_sum integer default 5,
  rating_count integer default 1,
  tags text[] default '{}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.community_interests (
  user_id uuid references public.profiles(id) on delete cascade,
  community_id uuid references public.communities(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (user_id, community_id)
);

create table if not exists public.video_comments (
  id uuid default gen_random_uuid() primary key,
  video_id uuid references public.videos(id) on delete cascade not null,
  user_name text not null,
  comment_text text not null,
  creator_reply text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
