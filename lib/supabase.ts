import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

// These will be replaced with actual Supabase project credentials
// Set up via environment variables or app config
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL ?? 'https://your-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? 'your-anon-key';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database helpers
export const db = {
  // Profile
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    if (error) throw error;
    return data;
  },

  async upsertProfile(profile: { id: string; username: string; total_xp?: number }) {
    const { data, error } = await supabase
      .from('profiles')
      .upsert(profile)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async addXP(userId: string, xp: number) {
    const { error } = await supabase.rpc('add_xp', { user_id: userId, xp_amount: xp });
    if (error) throw error;
  },

  // Progress
  async getUserProgress(userId: string) {
    const { data, error } = await supabase
      .from('user_progress')
      .select('*')
      .eq('user_id', userId);
    if (error) throw error;
    return data ?? [];
  },

  async saveLessonProgress(progress: {
    user_id: string;
    lesson_id: string;
    completed: boolean;
    xp_earned: number;
    code_saved?: string;
  }) {
    const { data, error } = await supabase
      .from('user_progress')
      .upsert(
        { ...progress, completed_at: progress.completed ? new Date().toISOString() : null },
        { onConflict: 'user_id,lesson_id' }
      )
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  // Achievements
  async getUserAchievements(userId: string) {
    const { data, error } = await supabase
      .from('achievements')
      .select('*')
      .eq('user_id', userId);
    if (error) throw error;
    return data ?? [];
  },

  async awardBadge(userId: string, badgeId: string) {
    const { error } = await supabase
      .from('achievements')
      .insert({ user_id: userId, badge_id: badgeId });
    // Ignore duplicate errors (badge already awarded)
    if (error && !error.message.includes('duplicate')) throw error;
  },
};

// SQL to run in Supabase SQL Editor:
export const DATABASE_SCHEMA = `
-- Enable RLS
alter table auth.users enable row level security;

-- Profiles table
create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text not null,
  avatar_url text,
  total_xp int default 0,
  created_at timestamptz default now()
);
alter table profiles enable row level security;
create policy "Users can view own profile" on profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles for insert with check (auth.uid() = id);

-- User progress
create table if not exists user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  lesson_id text not null,
  completed boolean default false,
  xp_earned int default 0,
  code_saved text,
  completed_at timestamptz,
  unique(user_id, lesson_id)
);
alter table user_progress enable row level security;
create policy "Users can manage own progress" on user_progress for all using (auth.uid() = user_id);

-- Achievements
create table if not exists achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  badge_id text not null,
  earned_at timestamptz default now(),
  unique(user_id, badge_id)
);
alter table achievements enable row level security;
create policy "Users can view own achievements" on achievements for select using (auth.uid() = user_id);
create policy "Users can insert own achievements" on achievements for insert with check (auth.uid() = user_id);

-- Add XP function
create or replace function add_xp(user_id uuid, xp_amount int)
returns void language plpgsql security definer as $$
begin
  update profiles set total_xp = total_xp + xp_amount where id = user_id;
end;
$$;

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)));
  return new;
end;
$$;

create or replace trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
`;
