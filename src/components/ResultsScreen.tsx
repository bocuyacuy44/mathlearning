import React from 'react';
import { Trophy, Clock, Target, BarChart3, Home, RefreshCw } from 'lucide-react';
import type { Problem, Badge } from '../types';

interface ResultsScreenProps {
  problems: Problem[];
  totalTime: number;
  newBadges: Badge[];
  onBackToMenu: () => void;
  onPlayAgain: () => void;
  darkMode: boolean;
}

export default function ResultsScreen({
  problems,
  totalTime,
  newBadges,
  onBackToMenu,
  onPlayAgain,
  darkMode
}: ResultsScreenProps) {
  const correctAnswers = problems.filter(p => p.correct).length;
  const accuracy = problems.length > 0 ? (correctAnswers / problems.length * 100).toFixed(1) : '0';
  const averageTime = problems.length > 0 ? (totalTime / problems.length).toFixed(1) : '0';

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} p-4`}>
      <div className="max-w-4xl mx-auto">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8 mb-6`}>
          <div className="text-center mb-8">
            <Trophy className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
            <h2 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              Permainan Selesai!
            </h2>
          </div>

          <div className="grid md:grid-cols-4 gap-6 mb-8">
            <div className={`text-center p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <BarChart3 className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <div className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {problems.length}
              </div>
              <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Total Soal
              </div>
            </div>

            <div className={`text-center p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <Target className="h-8 w-8 text-green-500 mx-auto mb-2" />
              <div className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {accuracy}%
              </div>
              <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Akurasi
              </div>
            </div>

            <div className={`text-center p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <Clock className="h-8 w-8 text-purple-500 mx-auto mb-2" />
              <div className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {averageTime}s
              </div>
              <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Rata-rata Waktu
              </div>
            </div>

            <div className={`text-center p-4 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
              <Trophy className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
              <div className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                {correctAnswers}
              </div>
              <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Jawaban Benar
              </div>
            </div>
          </div>

          {newBadges.length > 0 && (
            <div className="mb-8">
              <h3 className={`text-xl font-bold text-center mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
                🎉 Badge Baru Diraih!
              </h3>
              <div className="flex flex-wrap justify-center gap-4">
                {newBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className={`${darkMode ? 'bg-gradient-to-r from-purple-800 to-pink-800' : 'bg-gradient-to-r from-purple-500 to-pink-500'} text-white p-4 rounded-lg text-center animate-bounce`}
                  >
                    <div className="text-3xl mb-2">{badge.icon}</div>
                    <div className="font-bold">{badge.name}</div>
                    <div className="text-sm opacity-90">{badge.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex justify-center space-x-4">
            <button
              onClick={onPlayAgain}
              className="bg-gradient-to-r from-green-500 to-blue-500 text-white font-bold py-3 px-6 rounded-lg hover:from-green-600 hover:to-blue-600 transition-all flex items-center space-x-2 shadow-lg"
            >
              <RefreshCw className="h-5 w-5" />
              <span>Main Lagi</span>
            </button>
            <button
              onClick={onBackToMenu}
              className={`flex items-center space-x-2 px-6 py-3 rounded-lg font-bold transition-colors ${
                darkMode
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <Home className="h-5 w-5" />
              <span>Menu Utama</span>
            </button>
          </div>
        </div>

        {problems.length > 0 && (
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6`}>
            <h3 className={`text-lg font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              Detail Jawaban
            </h3>
            <div className="grid gap-2 max-h-48 overflow-y-auto">
              {problems.map((problem, index) => (
                <div
                  key={problem.id}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    problem.correct
                      ? darkMode ? 'bg-green-900/20' : 'bg-green-50'
                      : darkMode ? 'bg-red-900/20' : 'bg-red-50'
                  }`}
                >
                  <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
                    {index + 1}. {problem.num1} {problem.operation === 'addition' ? '+' : 
                                  problem.operation === 'subtraction' ? '-' :
                                  problem.operation === 'multiplication' ? '×' : '÷'} {problem.num2}
                  </span>
                  <div className="flex items-center space-x-2">
                    <span className={`font-bold ${problem.correct ? 'text-green-600' : 'text-red-600'}`}>
                      {problem.userAnswer} {!problem.correct && `(${problem.answer})`}
                    </span>
                    <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {problem.timeSpent?.toFixed(1)}s
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}