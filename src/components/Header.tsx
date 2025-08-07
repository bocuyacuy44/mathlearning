import React from 'react';
import { Calculator, Moon, Sun, Trophy, Target, User, LogOut, Shield } from 'lucide-react';
import type { UserStats } from '../types';
import type { UserProfile } from '../hooks/useAuth';

interface HeaderProps {
  stats: UserStats;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  user?: UserProfile | null;
  onSignOut: () => void;
  onAdminPanel?: () => void;
}

export default function Header({ stats, darkMode, onToggleDarkMode, user, onSignOut, onAdminPanel }: HeaderProps) {
  const accuracy = stats.totalProblems > 0 ? (stats.correctAnswers / stats.totalProblems * 100).toFixed(1) : '0';

  return (
    <header className={`${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg border-b-4 border-blue-500`}>
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Calculator className="h-8 w-8 text-blue-600" />
            <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              Math Master
            </h1>
          </div>
          
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <Target className="h-4 w-4 text-green-500" />
                <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
                  Akurasi: {accuracy}%
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <Trophy className="h-4 w-4 text-yellow-500" />
                <span className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
                  Streak: {stats.currentStreak} hari
                </span>
              </div>
            </div>
            
            {user && (
              <div className="flex items-center space-x-2">
                <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  <div className="font-medium">{user.full_name || 'User'}</div>
                  <div className="text-xs opacity-75">{user.email}</div>
                </div>
                <div className="flex items-center space-x-1">
                  {onAdminPanel && (
                    <button
                      onClick={onAdminPanel}
                      className={`p-2 rounded-lg transition-colors ${
                        darkMode 
                          ? 'bg-red-800 text-red-300 hover:bg-red-700' 
                          : 'bg-red-100 text-red-600 hover:bg-red-200'
                      }`}
                      title="Admin Panel"
                    >
                      <Shield className="h-4 w-4" />
                    </button>
                  )}
                  <button
                    onClick={onSignOut}
                    className={`p-2 rounded-lg transition-colors ${
                      darkMode 
                        ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                    title="Sign Out"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
            
            <button
              onClick={onToggleDarkMode}
              className={`p-2 rounded-lg transition-colors ${
                darkMode 
                  ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' 
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}