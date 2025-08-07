import type { Badge, UserStats } from '../types';

export const badges: Badge[] = [
  {
    id: 'first-problem',
    name: 'Pemula',
    description: 'Selesaikan soal pertama Anda',
    icon: '🌟',
    requirement: (stats) => stats.totalProblems >= 1
  },
  {
    id: 'streak-3',
    name: 'Konsisten',
    description: 'Bermain selama 3 hari berturut-turut',
    icon: '🔥',
    requirement: (stats) => stats.currentStreak >= 3
  },
  {
    id: 'streak-7',
    name: 'Dedikasi Tinggi',
    description: 'Bermain selama 1 minggu berturut-turut',
    icon: '💪',
    requirement: (stats) => stats.currentStreak >= 7
  },
  {
    id: 'accuracy-90',
    name: 'Master Akurasi',
    description: 'Capai akurasi 90% atau lebih',
    icon: '🎯',
    requirement: (stats) => stats.totalProblems >= 20 && (stats.correctAnswers / stats.totalProblems) >= 0.9
  },
  {
    id: 'speed-demon',
    name: 'Kilat',
    description: 'Rata-rata waktu jawab di bawah 5 detik',
    icon: '⚡',
    requirement: (stats) => stats.totalProblems >= 20 && stats.averageTime <= 5
  },
  {
    id: 'hundred-problems',
    name: 'Rajin Berlatih',
    description: 'Selesaikan 100 soal',
    icon: '📚',
    requirement: (stats) => stats.totalProblems >= 100
  },
  {
    id: 'perfect-day',
    name: 'Hari Sempurna',
    description: 'Selesaikan target harian dengan akurasi 100%',
    icon: '👑',
    requirement: (stats) => {
      const today = stats.dailyProgress.find(p => p.date === new Date().toDateString());
      return today && today.completed && today.correctAnswers === today.problemsSolved;
    }
  }
];

export const checkNewBadges = (oldStats: UserStats, newStats: UserStats): Badge[] => {
  const newBadges: Badge[] = [];
  
  for (const badge of badges) {
    if (!oldStats.badges.includes(badge.id) && badge.requirement(newStats)) {
      newBadges.push(badge);
    }
  }
  
  return newBadges;
};