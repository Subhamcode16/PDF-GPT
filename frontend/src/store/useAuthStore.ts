import { create } from 'zustand';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { StreakData, StreakUpdateResult } from '../types/streak';
import * as api from '../lib/api';

interface AuthState {
    session: Session | null;
    user: User | null;
    loading: boolean;
    showLoginAnimation: boolean;
    showLogoutAnimation: boolean;
    isNewUser: boolean;
    streakData: StreakData | null;
    streakLoading: boolean;
    setSession: (session: Session | null) => void;
    setUser: (user: User | null) => void;
    signOut: () => Promise<void>;
    triggerLoginAnimation: (isNewUser?: boolean) => void;
    triggerLogoutAnimation: () => void;
    hideLoginAnimation: () => void;
    hideLogoutAnimation: () => void;
    loadStreak: () => Promise<void>;
    updateStreak: () => Promise<StreakUpdateResult | null>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    session: null,
    user: null,
    loading: true,
    showLoginAnimation: false,
    showLogoutAnimation: false,
    isNewUser: false,
    streakData: null,
    streakLoading: false,

    setSession: (session) => {
        set({ session, user: session?.user ?? null, loading: false });
        // Load streak data when user logs in
        if (session?.user) {
            get().loadStreak();
        }
    },

    setUser: (user) => set({ user }),

    signOut: async () => {
        set({ showLogoutAnimation: true });
        await supabase.auth.signOut();
        set({ session: null, user: null, streakData: null });
    },

    triggerLoginAnimation: (isNewUser = false) => set({ showLoginAnimation: true, isNewUser }),
    triggerLogoutAnimation: () => set({ showLogoutAnimation: true }),
    hideLoginAnimation: () => set({ showLoginAnimation: false }),
    hideLogoutAnimation: () => set({ showLogoutAnimation: false }),

    loadStreak: async () => {
        const user = get().user;
        if (!user) return;

        set({ streakLoading: true });
        try {
            const streakData = await api.getDailyStreak(user.id);
            set({ streakData, streakLoading: false });
        } catch (error) {
            console.error('Failed to load streak:', error);
            set({ streakLoading: false });
        }
    },

    updateStreak: async () => {
        const user = get().user;
        if (!user) return null;

        try {
            const result = await api.updateDailyStreak(user.id);
            set({ streakData: result });
            return result;
        } catch (error) {
            console.error('Failed to update streak:', error);
            return null;
        }
    },
}));
