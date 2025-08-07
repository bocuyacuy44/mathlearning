import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle, XCircle, Clock, ArrowRight, Home } from 'lucide-react';
import type { Problem, Operation, Difficulty, GameMode } from '../types';
import { generateProblem, getOperationSymbol } from '../utils/mathUtils';

interface GameScreenProps {
  operation: Operation;
  difficulty: Difficulty;
  gameMode: GameMode;
  onGameEnd: (results: { problems: Problem[]; totalTime: number }) => void;
  onBackToMenu: () => void;
  darkMode: boolean;
}

export default function GameScreen({
  operation,
  difficulty,
  gameMode,
  onGameEnd,
  onBackToMenu,
  darkMode
}: GameScreenProps) {
  const [problems, setProblems] = useState<Problem[]>([]);
  const [currentProblemIndex, setCurrentProblemIndex] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [gameStartTime] = useState(Date.now());
  const [problemStartTime, setProblemStartTime] = useState(Date.now());
  const [timeRemaining, setTimeRemaining] = useState(gameMode === 'challenge' ? 60 : 0);
  const [showResult, setShowResult] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    // Generate initial problem
    const initialProblem = generateProblem(operation, difficulty);
    setProblems([initialProblem]);
    setProblemStartTime(Date.now());
    inputRef.current?.focus();
  }, [operation, difficulty]);

  useEffect(() => {
    if (gameMode === 'challenge' && timeRemaining > 0) {
      const timer = setTimeout(() => {
        setTimeRemaining(timeRemaining - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (gameMode === 'challenge' && timeRemaining === 0 && problems.length > 0) {
      handleGameEnd();
    }
  }, [timeRemaining, gameMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (userAnswer.trim() === '') return;
    
    const answer = parseInt(userAnswer);
    const currentProblem = problems[currentProblemIndex];
    const timeSpent = (Date.now() - problemStartTime) / 1000;
    
    const updatedProblem: Problem = {
      ...currentProblem,
      userAnswer: answer,
      correct: answer === currentProblem.answer,
      timeSpent
    };

    const updatedProblems = [...problems];
    updatedProblems[currentProblemIndex] = updatedProblem;
    setProblems(updatedProblems);

    setShowResult(true);
    
    setTimeout(() => {
      setShowResult(false);
      
      if (gameMode === 'practice' && currentProblemIndex >= 9) {
        handleGameEnd();
      } else if (gameMode === 'challenge' && timeRemaining > 0) {
        const nextProblem = generateProblem(operation, difficulty);
        setProblems([...updatedProblems, nextProblem]);
        setCurrentProblemIndex(currentProblemIndex + 1);
        setUserAnswer('');
        setProblemStartTime(Date.now());
        inputRef.current?.focus();
      } else if (gameMode === 'practice') {
        const nextProblem = generateProblem(operation, difficulty);
        setProblems([...updatedProblems, nextProblem]);
        setCurrentProblemIndex(currentProblemIndex + 1);
        setUserAnswer('');
        setProblemStartTime(Date.now());
        inputRef.current?.focus();
      }
    }, 1500);
  };

  const handleGameEnd = () => {
    const totalTime = (Date.now() - gameStartTime) / 1000;
    onGameEnd({ problems: problems.filter(p => p.userAnswer !== undefined), totalTime });
  };

  if (problems.length === 0) return null;

  const currentProblem = problems[currentProblemIndex];
  const completedProblems = problems.filter(p => p.userAnswer !== undefined);
  const correctAnswers = completedProblems.filter(p => p.correct).length;

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} p-4`}>
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={onBackToMenu}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              darkMode 
                ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' 
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Home className="h-4 w-4" />
            <span>Kembali</span>
          </button>
          
          <div className="flex items-center space-x-4">
            {gameMode === 'challenge' && (
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-orange-500" />
                <span className={`font-bold ${timeRemaining <= 10 ? 'text-red-500' : darkMode ? 'text-white' : 'text-gray-800'}`}>
                  {timeRemaining}s
                </span>
              </div>
            )}
            <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              Soal: {currentProblemIndex + 1} | Benar: {correctAnswers}
            </div>
          </div>
        </div>

        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-xl p-8 mb-6`}>
          <div className="text-center">
            <div className={`text-6xl font-bold mb-8 ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              {currentProblem.num1} {getOperationSymbol(currentProblem.operation)} {currentProblem.num2} = ?
            </div>
            
            {showResult ? (
              <div className="animate-bounce">
                {problems[currentProblemIndex]?.correct ? (
                  <div className="flex items-center justify-center space-x-2 text-green-500 text-2xl font-bold">
                    <CheckCircle className="h-8 w-8" />
                    <span>Benar!</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center space-x-2 text-red-500 text-2xl font-bold">
                    <XCircle className="h-8 w-8" />
                    <span>Salah! Jawaban: {currentProblem.answer}</span>
                  </div>
                )}
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <input
                  ref={inputRef}
                  type="number"
                  value={userAnswer}
                  onChange={(e) => setUserAnswer(e.target.value)}
                  className={`w-48 h-16 text-3xl font-bold text-center rounded-lg border-2 focus:outline-none focus:ring-4 ${
                    darkMode
                      ? 'bg-gray-700 text-white border-gray-600 focus:border-blue-500 focus:ring-blue-500/20'
                      : 'bg-gray-50 text-gray-800 border-gray-300 focus:border-blue-500 focus:ring-blue-500/20'
                  }`}
                  placeholder="?"
                  autoComplete="off"
                />
                <div>
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-green-500 to-blue-500 text-white font-bold py-3 px-8 rounded-lg hover:from-green-600 hover:to-blue-600 transition-all flex items-center space-x-2 mx-auto shadow-lg"
                  >
                    <span>Jawab</span>
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {gameMode === 'practice' && (
          <div className="text-center">
            <div className={`inline-flex space-x-2 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              {Array.from({ length: Math.min(10, currentProblemIndex + 1) }).map((_, index) => (
                <div
                  key={index}
                  className={`w-4 h-4 rounded-full ${
                    index < completedProblems.length
                      ? completedProblems[index].correct
                        ? 'bg-green-500'
                        : 'bg-red-500'
                      : index === currentProblemIndex
                      ? 'bg-blue-500'
                      : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}