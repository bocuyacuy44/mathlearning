import React from 'react';
import { Play, Timer, BookOpen } from 'lucide-react';
import type { Operation, Difficulty, GameMode } from '../types';
import { getOperationName } from '../utils/mathUtils';

interface GameSettingsProps {
  operation: Operation;
  difficulty: Difficulty;
  gameMode: GameMode;
  onOperationChange: (operation: Operation) => void;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onGameModeChange: (mode: GameMode) => void;
  onStartGame: () => void;
  darkMode: boolean;
}

export default function GameSettings({
  operation,
  difficulty,
  gameMode,
  onOperationChange,
  onDifficultyChange,
  onGameModeChange,
  onStartGame,
  darkMode
}: GameSettingsProps) {
  const operations: Operation[] = ['addition', 'subtraction', 'multiplication', 'division', 'mixed'];
  const difficulties: { value: Difficulty; label: string; description: string }[] = [
    { value: 'easy', label: 'Mudah', description: 'Angka 1-10' },
    { value: 'medium', label: 'Sedang', description: 'Angka 5-50' },
    { value: 'hard', label: 'Sulit', description: 'Angka 10-100' }
  ];

  return (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl shadow-lg p-6 mb-6`}>
      <h2 className={`text-2xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
        Pengaturan Permainan
      </h2>
      
      <div className="grid md:grid-cols-3 gap-6">
        <div>
          <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Jenis Operasi
          </label>
          <div className="space-y-2">
            {operations.map((op) => (
              <button
                key={op}
                onClick={() => onOperationChange(op)}
                className={`w-full p-3 rounded-lg text-left transition-all ${
                  operation === op
                    ? 'bg-blue-500 text-white shadow-md'
                    : darkMode
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {getOperationName(op)}
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Tingkat Kesulitan
          </label>
          <div className="space-y-2">
            {difficulties.map((diff) => (
              <button
                key={diff.value}
                onClick={() => onDifficultyChange(diff.value)}
                className={`w-full p-3 rounded-lg text-left transition-all ${
                  difficulty === diff.value
                    ? 'bg-green-500 text-white shadow-md'
                    : darkMode
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <div className="font-medium">{diff.label}</div>
                <div className="text-xs opacity-75">{diff.description}</div>
              </button>
            ))}
          </div>
        </div>
        
        <div>
          <label className={`block text-sm font-medium mb-3 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            Mode Permainan
          </label>
          <div className="space-y-2">
            <button
              onClick={() => onGameModeChange('practice')}
              className={`w-full p-3 rounded-lg text-left transition-all flex items-center space-x-2 ${
                gameMode === 'practice'
                  ? 'bg-purple-500 text-white shadow-md'
                  : darkMode
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <BookOpen className="h-5 w-5" />
              <div>
                <div className="font-medium">Latihan</div>
                <div className="text-xs opacity-75">Tanpa batas waktu</div>
              </div>
            </button>
            <button
              onClick={() => onGameModeChange('challenge')}
              className={`w-full p-3 rounded-lg text-left transition-all flex items-center space-x-2 ${
                gameMode === 'challenge'
                  ? 'bg-purple-500 text-white shadow-md'
                  : darkMode
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Timer className="h-5 w-5" />
              <div>
                <div className="font-medium">Tantangan</div>
                <div className="text-xs opacity-75">10 soal dalam 60 detik</div>
              </div>
            </button>
          </div>
          
          <button
            onClick={onStartGame}
            className="w-full mt-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-bold py-4 px-6 rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all flex items-center justify-center space-x-2 shadow-lg"
          >
            <Play className="h-5 w-5" />
            <span>Mulai Bermain</span>
          </button>
        </div>
      </div>
    </div>
  );
}