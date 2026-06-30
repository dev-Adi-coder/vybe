-- ====================================
-- VYBE — Supabase SQL Schema
-- Supabase > SQL Editor > New query > Run
-- ====================================

-- Profiles (username, display name, bio)
create table public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text unique not null,
  display_name text,
  bio text,
  email text,
  created_at timestamptz default now()
);

-- Liked songs (from YouTube)
create table public.likes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  video_id text not null,
  title text not null,
  artist text not null,
  thumbnail text,
  created_at timestamptz default now(),
  unique(user_id, video_id)
);

-- Saved library (songs user explicitly saved)
create table public.library (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade,
  video_id text not null,
  title text not null,
  artist text not null,
  thumbnail text,
  created_at timestamptz default now(),
  unique(user_id, video_id)
);

-- Playlists
create table public.playlists (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  user_id uuid references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

-- Songs inside playlists
create table public.playlist_songs (
  id uuid default gen_random_uuid() primary key,
  playlist_id uuid references public.playlists(id) on delete cascade,
  video_id text not null,
  title text not null,
  artist text not null,
  thumbnail text,
  added_at timestamptz default now(),
  unique(playlist_id, video_id)
);

-- ── Row Level Security ──
alter table public.profiles enable row level security;
alter table public.likes enable row level security;
alter table public.library enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_songs enable row level security;

-- Profiles: anyone logged in can read all profiles (needed for Blend feature)
-- but only the owner can update their own
create policy "read all profiles" on public.profiles for select to authenticated using (true);
create policy "insert own profile" on public.profiles for insert to authenticated with check (auth.uid() = id);
create policy "update own profile" on public.profiles for update to authenticated using (auth.uid() = id);

-- Likes: only owner can read/write. Blend feature reads via direct query (allowed since select policy below permits authenticated users to see likes for matching purposes)
create policy "read own likes" on public.likes for select to authenticated using (true);
create policy "insert own likes" on public.likes for insert to authenticated with check (auth.uid() = user_id);
create policy "delete own likes" on public.likes for delete to authenticated using (auth.uid() = user_id);

-- Library: strictly private
create policy "read own library" on public.library for select to authenticated using (auth.uid() = user_id);
create policy "insert own library" on public.library for insert to authenticated with check (auth.uid() = user_id);
create policy "delete own library" on public.library for delete to authenticated using (auth.uid() = user_id);

-- Playlists: strictly private
create policy "read own playlists" on public.playlists for select to authenticated using (auth.uid() = user_id);
create policy "insert own playlists" on public.playlists for insert to authenticated with check (auth.uid() = user_id);
create policy "delete own playlists" on public.playlists for delete to authenticated using (auth.uid() = user_id);

-- Playlist songs: only accessible via owning playlist
create policy "read own playlist_songs" on public.playlist_songs for select to authenticated
  using (exists (select 1 from public.playlists where id = playlist_id and user_id = auth.uid()));
create policy "insert own playlist_songs" on public.playlist_songs for insert to authenticated
  with check (exists (select 1 from public.playlists where id = playlist_id and user_id = auth.uid()));
create policy "delete own playlist_songs" on public.playlist_songs for delete to authenticated
  using (exists (select 1 from public.playlists where id = playlist_id and user_id = auth.uid()));

-- Index for username lookup (Blend feature)
create index profiles_username_idx on public.profiles(username);
