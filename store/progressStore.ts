import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import { UserProgress } from '../types/user';

interface ProgressState {
  progress: Record<string, UserProgress>; // keyed by lesson_id
  loading: boolean;
  loadProgress: (userId: string) => Promise<void>;
  completeLesson: (userId: string, lessonId: string, xp: number, code?: string) => Promise<void>;
  saveCode: (userId: string, lessonId: string, code: string) => Promise<void>;
  isCompleted: (lessonId: string) => boolean;
  getCode: (lessonId: string) => string | undefined;
  totalXP: () => number;
}

export const useProgressStore = create<ProgressState>((set, get) => ({
  progress: {},
  loading: false,

  loadProgress: async (userId) => {
    set({ loading: true });
    try {
      const { data } = await supabase
        .from('user_progress')
        .select('*')
        .eq('user_id', userId);
      const map: Record<string, UserProgress> = {};
      (data ?? []).forEach((p: UserProgress) => {
        map[p.lesson_id] = p;
      });
      set({ progress: map });
    } finally {
      set({ loading: false });
    }
  },

  completeLesson: async (userId, lessonId, xp, code) => {
    const existing = get().progress[lessonId];
    if (existing?.completed) return; // already completed, no re-award

    const { data } = await supabase
      .from('user_progress')
      .upsert(
        {
          user_id: userId,
          lesson_id: lessonId,
          completed: true,
          xp_earned: xp,
          code_saved: code,
          completed_at: new Date().toISOString(),
        },
        { onConflict: 'user_id,lesson_id' }
      )
      .select()
      .single();

    if (data) {
      set((state) => ({
        progress: { ...state.progress, [lessonId]: data },
      }));
      // Add XP to profile
      await supabase.rpc('add_xp', { user_id: userId, xp_amount: xp });
    }
  },

  saveCode: async (userId, lessonId, code) => {
    await supabase
      .from('user_progress')
      .upsert(
        { user_id: userId, lesson_id: lessonId, code_saved: code },
        { onConflict: 'user_id,lesson_id' }
      );
    set((state) => ({
      progress: {
        ...state.progress,
        [lessonId]: { ...state.progress[lessonId], code_saved: code } as UserProgress,
      },
    }));
  },

  isCompleted: (lessonId) => get().progress[lessonId]?.completed ?? false,

  getCode: (lessonId) => get().progress[lessonId]?.code_saved,

  totalXP: () =>
    Object.values(get().progress)
      .filter((p) => p.completed)
      .reduce((sum, p) => sum + (p.xp_earned ?? 0), 0),
}));
