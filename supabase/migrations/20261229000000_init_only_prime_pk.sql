-- ONLY PRIME PK — Initial PostgreSQL Schema, RLS Policies & Private Storage Setup
-- Run via Supabase CLI (`supabase db push`) or Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- =============================================================================
-- 1. TABLES
-- =============================================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  avatar_url text,
  plan_tier text not null default 'free' check (plan_tier in ('free', 'pro', 'ultra')),
  storage_quota_bytes bigint not null default 10737418240 check (storage_quota_bytes > 0), -- 10 GB
  theme_preference text not null default 'dark' check (theme_preference in ('dark', 'midnight', 'light')),
  reduced_motion boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  parent_id uuid references public.folders(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 120),
  category text not null default 'custom' check (category in ('photos', 'videos', 'documents', 'archives', 'custom')),
  color text not null default 'blue' check (color in ('blue', 'violet', 'cyan', 'amber', 'emerald', 'pink')),
  is_favorite boolean not null default false,
  is_trashed boolean not null default false,
  trashed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists idx_folders_unique_name
  on public.folders (user_id, coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name))
  where is_trashed = false;

create index if not exists idx_folders_user_parent
  on public.folders (user_id, parent_id)
  where is_trashed = false;

create table if not exists public.files (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  folder_id uuid references public.folders(id) on delete set null,
  name text not null check (char_length(trim(name)) between 1 and 255),
  original_name text not null,
  storage_path text not null unique,
  mime_type text not null,
  category text not null check (category in ('photos', 'videos', 'documents', 'archives', 'audio', 'other')),
  size_bytes bigint not null check (size_bytes >= 0 and size_bytes <= 524288000), -- 500 MB max/file
  is_favorite boolean not null default false,
  is_trashed boolean not null default false,
  trashed_at timestamptz,
  last_accessed_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_files_user_active
  on public.files (user_id, is_trashed, created_at desc);

create index if not exists idx_files_user_category
  on public.files (user_id, category)
  where is_trashed = false;

create index if not exists idx_files_user_folder
  on public.files (user_id, folder_id)
  where is_trashed = false;

create index if not exists idx_files_user_favorite
  on public.files (user_id, is_favorite)
  where is_trashed = false and is_favorite = true;

create table if not exists public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null check (action in ('upload', 'download', 'share', 'rename', 'move', 'trash', 'restore', 'delete', 'folder_create')),
  target_name text not null,
  file_id uuid references public.files(id) on delete set null,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_activity_user_created
  on public.activity_logs (user_id, created_at desc);

-- =============================================================================
-- 2. UPDATED_AT & NEW USER TRIGGERS
-- =============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_folders_updated_at on public.folders;
create trigger trg_folders_updated_at
  before update on public.folders
  for each row execute function public.set_updated_at();

drop trigger if exists trg_files_updated_at on public.files;
create trigger trg_files_updated_at
  before update on public.files
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_name text;
  v_avatar text;
begin
  v_name := coalesce(
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'name',
    split_part(coalesce(new.email, 'User'), '@', 1)
  );
  v_avatar := coalesce(
    new.raw_user_meta_data ->> 'avatar_url',
    new.raw_user_meta_data ->> 'picture'
  );

  insert into public.profiles (id, full_name, email, avatar_url)
  values (new.id, v_name, new.email, v_avatar)
  on conflict (id) do nothing;

  insert into public.folders (user_id, name, category, color)
  values
    (new.id, 'Photos', 'photos', 'blue'),
    (new.id, 'Videos', 'videos', 'violet'),
    (new.id, 'Documents', 'documents', 'cyan'),
    (new.id, 'Archives', 'archives', 'amber')
  on conflict do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- 3. STORAGE SUMMARY RPC (SECURITY INVOKER — RESPECTS RLS)
-- =============================================================================

create or replace function public.get_storage_summary()
returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_quota bigint := 10737418240;
  v_used bigint := 0;
  v_total_files bigint := 0;
  v_favorites bigint := 0;
  v_trashed bigint := 0;
  v_photos bigint := 0;
  v_videos bigint := 0;
  v_documents bigint := 0;
  v_archives bigint := 0;
  v_audio bigint := 0;
  v_other bigint := 0;
begin
  if v_uid is null then
    raise exception 'Not authenticated';
  end if;

  select coalesce(storage_quota_bytes, 10737418240)
    into v_quota
    from public.profiles
   where id = v_uid;

  select
    coalesce(sum(size_bytes) filter (where not is_trashed), 0),
    count(*) filter (where not is_trashed),
    count(*) filter (where not is_trashed and is_favorite),
    count(*) filter (where is_trashed),
    coalesce(sum(size_bytes) filter (where not is_trashed and category = 'photos'), 0),
    coalesce(sum(size_bytes) filter (where not is_trashed and category = 'videos'), 0),
    coalesce(sum(size_bytes) filter (where not is_trashed and category = 'documents'), 0),
    coalesce(sum(size_bytes) filter (where not is_trashed and category = 'archives'), 0),
    coalesce(sum(size_bytes) filter (where not is_trashed and category = 'audio'), 0),
    coalesce(sum(size_bytes) filter (where not is_trashed and category = 'other'), 0)
  into
    v_used, v_total_files, v_favorites, v_trashed,
    v_photos, v_videos, v_documents, v_archives, v_audio, v_other
  from public.files
  where user_id = v_uid;

  return jsonb_build_object(
    'quota_bytes', v_quota,
    'used_bytes', v_used,
    'available_bytes', greatest(v_quota - v_used, 0),
    'usage_percent', case when v_quota > 0 then round((v_used::numeric / v_quota::numeric) * 100, 1) else 0 end,
    'total_files', v_total_files,
    'favorite_files', v_favorites,
    'trashed_files', v_trashed,
    'breakdown', jsonb_build_object(
      'photos', v_photos,
      'videos', v_videos,
      'documents', v_documents,
      'archives', v_archives,
      'audio', v_audio,
      'other', v_other
    )
  );
end;
$$;

grant execute on function public.get_storage_summary() to authenticated;

-- =============================================================================
-- 4. ROW LEVEL SECURITY (RLS)
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.folders enable row level security;
alter table public.files enable row level security;
alter table public.activity_logs enable row level security;

-- Profiles
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Folders
drop policy if exists "folders_select_own" on public.folders;
create policy "folders_select_own" on public.folders
  for select using (auth.uid() = user_id);

drop policy if exists "folders_insert_own" on public.folders;
create policy "folders_insert_own" on public.folders
  for insert with check (auth.uid() = user_id);

drop policy if exists "folders_update_own" on public.folders;
create policy "folders_update_own" on public.folders
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "folders_delete_own" on public.folders;
create policy "folders_delete_own" on public.folders
  for delete using (auth.uid() = user_id);

-- Files
drop policy if exists "files_select_own" on public.files;
create policy "files_select_own" on public.files
  for select using (auth.uid() = user_id);

drop policy if exists "files_insert_own" on public.files;
create policy "files_insert_own" on public.files
  for insert with check (
    auth.uid() = user_id
    and split_part(storage_path, '/', 1) = auth.uid()::text
  );

drop policy if exists "files_update_own" on public.files;
create policy "files_update_own" on public.files
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "files_delete_own" on public.files;
create policy "files_delete_own" on public.files
  for delete using (auth.uid() = user_id);

-- Activity Logs
drop policy if exists "activity_select_own" on public.activity_logs;
create policy "activity_select_own" on public.activity_logs
  for select using (auth.uid() = user_id);

drop policy if exists "activity_insert_own" on public.activity_logs;
create policy "activity_insert_own" on public.activity_logs
  for insert with check (auth.uid() = user_id);

-- =============================================================================
-- 5. PRIVATE STORAGE BUCKETS & POLICIES
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vault-files',
  'vault-files',
  false,
  524288000, -- 500 MB
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif',
    'video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska',
    'audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/webm',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'text/plain', 'text/csv', 'text/markdown', 'application/json',
    'application/zip', 'application/x-zip-compressed', 'application/x-rar-compressed',
    'application/x-7z-compressed', 'application/gzip', 'application/x-tar'
  ]
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  false,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Private storage RLS: users can only access objects under `<auth.uid()>/`
drop policy if exists "vault_files_select_own" on storage.objects;
create policy "vault_files_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'vault-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "vault_files_insert_own" on storage.objects;
create policy "vault_files_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'vault-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "vault_files_update_own" on storage.objects;
create policy "vault_files_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'vault-files' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'vault-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "vault_files_delete_own" on storage.objects;
create policy "vault_files_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'vault-files' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_select_own" on storage.objects;
create policy "avatars_select_own" on storage.objects
  for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_insert_own" on storage.objects;
create policy "avatars_insert_own" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_update_own" on storage.objects;
create policy "avatars_update_own" on storage.objects
  for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "avatars_delete_own" on storage.objects;
create policy "avatars_delete_own" on storage.objects
  for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
