-- Create a table for public profiles
create table profiles (
  id uuid references auth.users not null primary key,
  email text,
  username text,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Set up Row Level Security (RLS)
-- Enable RLS
alter table profiles enable row level security;

-- Policy: Users can view their own profile
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

-- Policy: Users can update their own profile
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

-- Function to handle new user signup
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;

-- Trigger the function every time a user is created
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- EDUCATION HUB TABLES

-- Table to track quiz and module progress
create table if not exists student_progress (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users not null,
  item_id text not null, -- e.g., 'quiz-beginner', 'module-satellites'
  type text not null, -- 'quiz' or 'module'
  score int, -- For quizzes
  max_score int, -- For quizzes
  completed boolean default false,
  completed_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, item_id)
);

alter table student_progress enable row level security;

create policy "Users can view own progress" on student_progress
  for select using (auth.uid() = user_id);

create policy "Users can insert own progress" on student_progress
  for insert with check (auth.uid() = user_id);

create policy "Users can update own progress" on student_progress
  for update using (auth.uid() = user_id);
