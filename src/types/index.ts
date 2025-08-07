export type Operation = 'addition' | 'subtraction' | 'multiplication' | 'division' | 'mixed';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type GameMode = 'practice' | 'challenge';

export interface Problem {
  id: string;
  num1: number;
  num2: number;
  operation: Operation;
  answer: number;
  userAnswer?: number;
  correct?: boolean;
  timeSpent?: number;
}

export interface DailyProgress {
  day: number;
  date: string;
  problemsSolved: number;
  correctAnswers: number;
  averageTime: number;
  completed: boolean;
}

export interface UserStats {
  totalProblems: number;
  correctAnswers: number;
  averageTime: number;
  currentStreak: number;
  longestStreak: number;
  badges: string[];
  dailyProgress: DailyProgress[];
  lastPlayDate: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  requirement: (stats: UserStats) => boolean;
}