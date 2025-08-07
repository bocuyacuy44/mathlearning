import apiClient from '../lib/api';
import type { UserStats, DailyProgress } from '../types';

export const getApiStats = async (userId: string): Promise<UserStats> => {
  try {
    const { data, error } = await apiClient.getStats();

    if (error || !data) {
      throw new Error(error || 'Failed to fetch stats');
    }

    // Convert API response to local format
    const userStats: UserStats = {
      totalProblems: data.total_problems || 0,
      correctAnswers: data.correct_answers || 0,
      averageTime: data.average_time || 0,
      currentStreak: data.current_streak || 0,
      longestStreak: data.longest_streak || 0,
      badges: data.badges || [],
      dailyProgress: data.daily_progress?.map((p: any) => ({
        day: p.day,
        date: new Date(p.date).toDateString(),
        problemsSolved: p.problems_solved,
        correctAnswers: p.correct_answers,
        averageTime: p.average_time,
        completed: p.completed
      })) || [],
      lastPlayDate: data.last_play_date || ''
    };

    return userStats;
  } catch (error) {
    console.error('Error fetching stats from API:', error);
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
  }
};

export const saveApiStats = async (userId: string, stats: UserStats): Promise<void> => {
  try {
    const { error } = await apiClient.updateStats({
      total_problems: stats.totalProblems,
      correct_answers: stats.correctAnswers,
      average_time: stats.averageTime,
      current_streak: stats.currentStreak,
      longest_streak: stats.longestStreak,
      badges: stats.badges,
      last_play_date: stats.lastPlayDate || null,
    });

    if (error) {
      throw new Error(error);
    }
  } catch (error) {
    console.error('Error saving stats to API:', error);
    throw error;
  }
};

export const updateApiDailyProgress = async (
  userId: string, 
  stats: UserStats, 
  problemsSolved: number, 
  correctAnswers: number, 
  timeSpent: number
): Promise<UserStats> => {
  try {
    // Submit game result to API
    const { data, error } = await apiClient.submitGameResult({
      problems_solved: problemsSolved,
      correct_answers: correctAnswers,
      time_spent: timeSpent
    });

    if (error) {
      throw new Error(error);
    }

    // Get updated stats from API
    const updatedStats = await getApiStats(userId);
    return updatedStats;
  } catch (error) {
    console.error('Error updating daily progress in API:', error);
    // Return original stats if API call fails
    return stats;
  }
};