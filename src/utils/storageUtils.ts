import type { UserStats, DailyProgress } from '../types';

const STORAGE_KEY = 'mathTrainingStats';

export const getStoredStats = (): UserStats => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  
  return {
    totalProblems: 0,
    correctAnswers: 0,
    averageTime: 0,
    currentStreak: 0,
    longestStreak: 0,
    badges: [],
    dailyProgress: [],
    lastPlayDate: ''
  };
};

export const saveStats = (stats: UserStats): void => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
};

export const updateDailyProgress = (stats: UserStats, problemsSolved: number, correctAnswers: number, timeSpent: number): UserStats => {
  const today = new Date().toDateString();
  const dayNumber = Math.floor((Date.now() - new Date(2025, 0, 1).getTime()) / (1000 * 60 * 60 * 24)) + 1;
  
  let dailyProgress = [...stats.dailyProgress];
  const todayProgress = dailyProgress.find(p => p.date === today);
  
  if (todayProgress) {
    todayProgress.problemsSolved += problemsSolved;
    todayProgress.correctAnswers += correctAnswers;
    todayProgress.averageTime = (todayProgress.averageTime + timeSpent) / 2;
    todayProgress.completed = todayProgress.problemsSolved >= 10;
  } else {
    dailyProgress.push({
      day: dayNumber,
      date: today,
      problemsSolved,
      correctAnswers,
      averageTime: timeSpent,
      completed: problemsSolved >= 10
    });
  }
  
  // Update streak
  let currentStreak = 0;
  const sortedProgress = dailyProgress.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  
  for (const progress of sortedProgress) {
    if (progress.completed) {
      currentStreak++;
    } else {
      break;
    }
  }
  
  return {
    ...stats,
    dailyProgress,
    currentStreak,
    longestStreak: Math.max(stats.longestStreak, currentStreak),
    lastPlayDate: today
  };
};