-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- PROFILES TABLE
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  display_name text,
  avatar_url text,
  weight_kg numeric,
  height_cm numeric,
  age integer,
  sex text,
  activity_level text,
  diet_goal text,
  dietary_restrictions text[],
  bio text,
  is_public boolean default false,
  share_history boolean default false,
  email_recommendations boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone."
  on profiles for select
  using ( is_public = true );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = id );

create policy "Users can update own profile."
  on profiles for update
  using ( auth.uid() = id );

create policy "Users can view own profile."
  on profiles for select
  using ( auth.uid() = id );

-- SCANS TABLE
create table public.scans (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  image_url text not null,
  food_name text not null,
  calories numeric not null,
  protein_g numeric not null,
  carbs_g numeric not null,
  fat_g numeric not null,
  fiber_g numeric,
  ai_comment text,
  created_at timestamptz default now()
);

alter table public.scans enable row level security;

create policy "Users can view their own scans"
  on scans for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own scans"
  on scans for insert
  with check ( auth.uid() = user_id );

create policy "Users can delete their own scans"
  on scans for delete
  using ( auth.uid() = user_id );

create policy "Shared scans are viewable by everyone"
  on scans for select
  using ( exists (select 1 from profiles where profiles.id = scans.user_id and profiles.share_history = true) );

-- RECOMMENDATIONS TABLE
create table public.recommendations (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  content jsonb not null,
  generated_at timestamptz default now()
);

alter table public.recommendations enable row level security;

create policy "Users can view their own recommendations"
  on recommendations for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own recommendations"
  on recommendations for insert
  with check ( auth.uid() = user_id );

create policy "Users can delete their own recommendations"
  on recommendations for delete
  using ( auth.uid() = user_id );

-- STORAGE BUCKETS
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true);
insert into storage.buckets (id, name, public) values ('scans', 'scans', true);

-- Avatars RLS
create policy "Avatar images are publicly accessible."
  on storage.objects for select
  using ( bucket_id = 'avatars' );

create policy "Anyone can upload an avatar."
  on storage.objects for insert
  with check ( bucket_id = 'avatars' );

create policy "Users can update their own avatars."
  on storage.objects for update
  using ( auth.uid() = owner and bucket_id = 'avatars' );

create policy "Users can delete their own avatars."
  on storage.objects for delete
  using ( auth.uid() = owner and bucket_id = 'avatars' );

-- Scans RLS
create policy "Scan images are publicly accessible."
  on storage.objects for select
  using ( bucket_id = 'scans' );

create policy "Anyone can upload a scan."
  on storage.objects for insert
  with check ( bucket_id = 'scans' );

create policy "Users can delete their own scan images."
  on storage.objects for delete
  using ( auth.uid() = owner and bucket_id = 'scans' );

-- TRIGGER TO CREATE PROFILE ON SIGNUP
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, username, display_name, avatar_url)
  values (
    new.id,
    split_part(new.email, '@', 1) || '_' || substr(md5(random()::text), 1, 4),
    split_part(new.email, '@', 1),
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
