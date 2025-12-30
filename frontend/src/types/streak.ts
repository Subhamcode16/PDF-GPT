export interface StreakData {
    userId: string;
    currentStreak: number;
    longestStreak: number;
    lastActivityDate: string; // ISO date string (YYYY-MM-DD)
}

export interface StreakUpdateResult extends StreakData {
    isNewStreak: boolean; // True if streak was incremented today
    milestoneReached: boolean; // True if 7-day milestone reached
    xpAwarded: number; // Total XP awarded to all bots (0 or 100 * bot_count)
}
