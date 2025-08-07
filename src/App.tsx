import React, { useState, useEffect } from 'react';
import { useAuth } from './hooks/useAuth';
import AuthForm from './components/AuthForm';
import AdminPanel from './components/AdminPanel';
import Header from './components/Header';
import GameSettings from './components/GameSettings';
import GameScreen from './components/GameScreen';
import ResultsScreen from './components/ResultsScreen';
import ProgressTracker from './components/ProgressTracker';
import type { Operation, Difficulty, GameMode, UserStats, Problem } from './types';
import { getStoredStats, saveStats, updateDailyProgress } from './utils/storageUtils';
import { getApiStats, saveApiStats, updateApiDailyProgress } from './utils/apiStorageUtils';
import { checkNewBadges } from './utils/badgeUtils';

type Screen = 'menu' | 'game' | 'results' | 'admin';

function App() {
  const { user, profile, loading: authLoading, signOut, isAdmin } = useAuth();
  const [screen, setScreen] = useState<Screen>('menu');
  const [operation, setOperation] = useState<Operation>('addition');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [gameMode, setGameMode] = useState<GameMode>('practice');
  const [stats, setStats] = useState<UserStats>(getStoredStats());
  const [gameResults, setGameResults] = useState<{ problems: Problem[]; totalTime: number } | null>(null);
  const [newBadges, setNewBadges] = useState<any[]>([]);
  const [darkMode, setDarkMode] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('mathTrainingDarkMode');
    if (saved) {
      setDarkMode(JSON.parse(saved));
    }
  }, []);

  useEffect(() => {
    if (user) {
      loadUserStats();
    }
  }, [user]);

  const loadUserStats = async () => {
    if (!user) return;
    
    setStatsLoading(true);
    try {
      const apiStats = await getApiStats(user.id);
      setStats(apiStats);
    } catch (error) {
      console.error('Error loading user stats:', error);
      // Fallback to local storage
      setStats(getStoredStats());
    } finally {
      setStatsLoading(false);
    }
  };
  useEffect(() => {
    localStorage.setItem('mathTrainingDarkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const handleGameEnd = async (results: { problems: Problem[]; totalTime: number }) => {
    const oldStats = { ...stats };
    const correctAnswers = results.problems.filter(p => p.correct).length;
    const averageTime = results.totalTime / results.problems.length;

    let newStats: UserStats = {
      ...stats,
      totalProblems: stats.totalProblems + results.problems.length,
      correctAnswers: stats.correctAnswers + correctAnswers,
      averageTime: stats.totalProblems > 0 
        ? (stats.averageTime * stats.totalProblems + results.totalTime) / (stats.totalProblems + results.problems.length)
        : averageTime
    };

    if (user) {
      newStats = await updateApiDailyProgress(user.id, newStats, results.problems.length, correctAnswers, averageTime);
    } else {
      newStats = updateDailyProgress(newStats, results.problems.length, correctAnswers, averageTime);
    }
    
    const earnedBadges = checkNewBadges(oldStats, newStats);
    newStats.badges = [...newStats.badges, ...earnedBadges.map(b => b.id)];

    setStats(newStats);
    
    if (user) {
      try {
        await saveApiStats(user.id, newStats);
      } catch (error) {
        console.error('Error saving stats to API:', error);
        // Fallback to local storage
        saveStats(newStats);
      }
    } else {
      saveStats(newStats);
    }
    
    setGameResults(results);
    setNewBadges(earnedBadges);
    setScreen('results');
  };

  const handleBackToMenu = () => {
    setScreen('menu');
    setGameResults(null);
    setNewBadges([]);
  };

  const handlePlayAgain = () => {
    setScreen('game');
    setNewBadges([]);
  };

  const handleSignOut = async () => {
    await signOut();
    setStats(getStoredStats());
    setScreen('menu');
  };

  if (authLoading) {
    return (
      <div className={`min-h-screen flex items-center justify-center ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthForm darkMode={darkMode} />;
  }

  if (screen === 'admin' && isAdmin) {
    return <AdminPanel darkMode={darkMode} onBack={handleBackToMenu} />;
  }
  return (
    <div className={`min-h-screen transition-colors ${darkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {screen === 'menu' && (
        <>
          <Header 
            stats={stats} 
            darkMode={darkMode} 
            onToggleDarkMode={() => setDarkMode(!darkMode)}
            user={profile}
            onSignOut={handleSignOut}
            onAdminPanel={isAdmin ? () => setScreen('admin') : undefined}
          />
          <div className="max-w-6xl mx-auto px-4 py-8">
            {statsLoading && (
              <div className="text-center mb-6">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Loading your progress...</p>
              </div>
            )}
            <GameSettings
              operation={operation}
              difficulty={difficulty}
              gameMode={gameMode}
              onOperationChange={setOperation}
              onDifficultyChange={setDifficulty}
              onGameModeChange={setGameMode}
              onStartGame={() => setScreen('game')}
              darkMode={darkMode}
            />
            <ProgressTracker stats={stats} darkMode={darkMode} />
          </div>
        </>
      )}

      {screen === 'game' && (
        <GameScreen
          operation={operation}
          difficulty={difficulty}
          gameMode={gameMode}
          onGameEnd={handleGameEnd}
          onBackToMenu={handleBackToMenu}
          darkMode={darkMode}
        />
      )}

      {screen === 'results' && gameResults && (
        <ResultsScreen
          problems={gameResults.problems}
          totalTime={gameResults.totalTime}
          newBadges={newBadges}
          onBackToMenu={handleBackToMenu}
          onPlayAgain={handlePlayAgain}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}

export default App;