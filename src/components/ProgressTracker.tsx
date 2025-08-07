import React from 'react';
import { Calendar, Flame, Award, TrendingUp } from 'lucide-react';
import type { UserStats } from '../types';
import { badges } from '../utils/badgeUtils';

interface ProgressTrackerProps {
  stats: UserStats;
  darkMode: boolean;
}

export default function ProgressTracker({ stats, darkMode }: ProgressTrackerProps) {
  const today = new Date().toDateString();
  const todayProgress = stats.dailyProgress.find(p => p.date === today);
  const todayProblems = todayProgress?.problemsSolved || 0;
  const todayTarget = 10;
  
  const accuracy = stats.totalProblems > 0 ? (stats.correctAnswers / stats.totalProblems * 100).toFixed(1) : '0';
  const earnedBadges = badges.filter(badge => stats.badges.includes(badge.id));
  
  // Generate 30-day roadmap
  const roadmapDays = Array.from({ length: 30 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() - (29 - i));
    const dateString = date.toDateString();
    const dayProgress = stats.dailyProgress.find(p => p.date === dateString);
    return {
      day: i + 1,
      date: dateString,
      completed: dayProgress?.completed || false,
      problems: dayProgress?.problemsSolved || 0,
      isToday: dateString === today
    };
  });

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      {/* Daily Progress */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
        <div className="flex items-center space-x-2 mb-4">
          <Calendar className="h-6 w-6 text-blue-500" />
          <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            Progress Harian
          </h3>
        </div>
        
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Target Hari Ini: {todayProblems}/{todayTarget} soal
            </span>
            <span className={`text-sm font-bold ${todayProblems >= todayTarget ? 'text-green-500' : 'text-orange-500'}`}>
              {Math.min(100, (todayProblems / todayTarget * 100)).toFixed(0)}%
            </span>
          </div>
          <div className={`h-3 rounded-full overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-300"
              style={{ width: `${Math.min(100, (todayProblems / todayTarget * 100))}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className={`text-center p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <Flame className="h-6 w-6 text-orange-500 mx-auto mb-1" />
            <div className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              {stats.currentStreak}
            </div>
            <div className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Hari Berturut-turut
            </div>
          </div>
          <div className={`text-center p-3 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
            <TrendingUp className="h-6 w-6 text-green-500 mx-auto mb-1" />
            <div className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              {accuracy}%
            </div>
            <div className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Akurasi Total
            </div>
          </div>
        </div>
      </div>

      {/* Badges */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
        <div className="flex items-center space-x-2 mb-4">
          <Award className="h-6 w-6 text-yellow-500" />
          <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
            Badge Koleksi
          </h3>
        </div>
        
        <div className="grid grid-cols-3 gap-3">
          {badges.map((badge) => {
            const earned = stats.badges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`text-center p-3 rounded-lg transition-all ${
                  earned
                    ? darkMode ? 'bg-gradient-to-br from-yellow-800 to-orange-800' : 'bg-gradient-to-br from-yellow-400 to-orange-400'
                    : darkMode ? 'bg-gray-700 opacity-50' : 'bg-gray-100 opacity-50'
                }`}
                title={badge.description}
              >
                <div className="text-2xl mb-1">{badge.icon}</div>
                <div className={`text-xs font-medium ${earned ? 'text-white' : darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {badge.name}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 30-Day Roadmap */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6 lg:col-span-2`}>
        <h3 className={`text-xl font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
          Roadmap 30 Hari
        </h3>
        <div className="grid grid-cols-10 gap-2">
          {roadmapDays.map((day) => (
            <div
              key={day.day}
              className={`aspect-square rounded-lg flex items-center justify-center text-xs font-bold transition-all ${
                day.isToday
                  ? 'bg-blue-500 text-white ring-2 ring-blue-300'
                  : day.completed
                  ? 'bg-green-500 text-white'
                  : day.problems > 0
                  ? 'bg-yellow-500 text-white'
                  : darkMode
                  ? 'bg-gray-700 text-gray-400'
                  : 'bg-gray-200 text-gray-500'
              }`}
              title={`Hari ${day.day}: ${day.problems} soal`}
            >
              {day.day}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center space-x-6 mt-4 text-xs">
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Selesai</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-yellow-500 rounded"></div>
            <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Sebagian</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-blue-500 rounded"></div>
            <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Hari Ini</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className={`w-3 h-3 rounded ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}></div>
            <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Belum</span>
          </div>
        </div>
      </div>
    </div>
  );
}