import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';

export default function StreakDisplay() {
    const { streakData, streakLoading } = useAuthStore();

    if (streakLoading || !streakData) {
        return null;
    }

    // Don't show if streak is 0
    if (streakData.currentStreak === 0) {
        return null;
    }

    return (
        <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-orange-500/10 to-red-500/10 border border-orange-500/20 rounded-full"
            title={`Longest streak: ${streakData.longestStreak} days`}
        >
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="text-sm font-semibold text-orange-600 dark:text-orange-400">
                {streakData.currentStreak} day{streakData.currentStreak !== 1 ? 's' : ''}
            </span>
        </motion.div>
    );
}
