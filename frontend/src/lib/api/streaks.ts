import { supabase } from '../supabase';
import type { StreakData, StreakUpdateResult } from '../../types/streak';

/**
 * Get the current daily streak data for a user
 */
export async function getDailyStreak(userId: string): Promise<StreakData> {
    const { data, error } = await supabase
        .from('user_streaks')
        .select('*')
        .eq('user_id', userId)
        .single();

    if (error) {
        // If no record exists, return default values
        if (error.code === 'PGRST116') {
            return {
                userId,
                currentStreak: 0,
                longestStreak: 0,
                lastActivityDate: '',
            };
        }
        throw error;
    }

    return {
        userId: data.user_id,
        currentStreak: data.current_streak,
        longestStreak: data.longest_streak,
        lastActivityDate: data.last_activity_date,
    };
}

/**
 * Update the daily streak for a user
 * - Only updates once per 24-hour period (based on last_activity_date)
 * - Increments streak if last activity was yesterday
 * - Resets to 1 if gap > 1 day
 * - Awards 100 XP to all user's bots on 7-day milestone
 */
export async function updateDailyStreak(userId: string): Promise<StreakUpdateResult> {
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

    // Get current streak data
    const currentData = await getDailyStreak(userId);

    // If already updated today, return current data
    if (currentData.lastActivityDate === today) {
        return {
            ...currentData,
            isNewStreak: false,
            milestoneReached: false,
            xpAwarded: 0,
        };
    }

    // Calculate new streak value
    let newStreak = 1;
    const lastDate = currentData.lastActivityDate ? new Date(currentData.lastActivityDate) : null;
    const todayDate = new Date(today);

    if (lastDate) {
        const daysDiff = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

        if (daysDiff === 1) {
            // Consecutive day - increment streak
            newStreak = currentData.currentStreak + 1;
        } else if (daysDiff === 0) {
            // Same day (shouldn't happen due to check above, but safety)
            newStreak = currentData.currentStreak;
        }
        // else: gap > 1 day, reset to 1 (default)
    }

    // Update longest streak if needed
    const newLongestStreak = Math.max(newStreak, currentData.longestStreak);

    // Check for 7-day milestone
    const milestoneReached = newStreak % 7 === 0 && newStreak > 0;
    let xpAwarded = 0;

    if (milestoneReached) {
        // Award 100 XP to all user's bots
        const { data: userBots, error: botsError } = await supabase
            .from('chatbots')
            .select('id, xp')
            .eq('user_id', userId);

        if (!botsError && userBots) {
            // Update each bot's XP
            for (const bot of userBots) {
                await supabase
                    .from('chatbots')
                    .update({ xp: bot.xp + 100 })
                    .eq('id', bot.id);
            }
            xpAwarded = userBots.length * 100;
        }
    }

    // Upsert streak data
    const { data, error } = await supabase
        .from('user_streaks')
        .upsert({
            user_id: userId,
            current_streak: newStreak,
            longest_streak: newLongestStreak,
            last_activity_date: today,
            updated_at: new Date().toISOString(),
        }, {
            onConflict: 'user_id'
        })
        .select()
        .single();

    if (error) {
        throw error;
    }

    return {
        userId: data.user_id,
        currentStreak: data.current_streak,
        longestStreak: data.longest_streak,
        lastActivityDate: data.last_activity_date,
        isNewStreak: true,
        milestoneReached,
        xpAwarded,
    };
}
