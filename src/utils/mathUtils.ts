import type { Operation, Difficulty, Problem } from '../types';

export const generateProblem = (operation: Operation, difficulty: Difficulty): Problem => {
  let num1: number, num2: number, answer: number;
  let actualOperation: Operation;

  if (operation === 'mixed') {
    const operations: Operation[] = ['addition', 'subtraction', 'multiplication', 'division'];
    actualOperation = operations[Math.floor(Math.random() * operations.length)];
  } else {
    actualOperation = operation;
  }

  const ranges = {
    easy: { min: 1, max: 10 },
    medium: { min: 5, max: 50 },
    hard: { min: 10, max: 100 }
  };

  const range = ranges[difficulty];

  switch (actualOperation) {
    case 'addition':
      num1 = Math.floor(Math.random() * range.max) + range.min;
      num2 = Math.floor(Math.random() * range.max) + range.min;
      answer = num1 + num2;
      break;
    case 'subtraction':
      num1 = Math.floor(Math.random() * range.max) + range.min;
      num2 = Math.floor(Math.random() * (num1 - 1)) + 1;
      answer = num1 - num2;
      break;
    case 'multiplication':
      const multRange = difficulty === 'easy' ? { min: 1, max: 10 } : 
                       difficulty === 'medium' ? { min: 2, max: 15 } : 
                       { min: 5, max: 20 };
      num1 = Math.floor(Math.random() * multRange.max) + multRange.min;
      num2 = Math.floor(Math.random() * multRange.max) + multRange.min;
      answer = num1 * num2;
      break;
    case 'division':
      num2 = Math.floor(Math.random() * 9) + 2;
      answer = Math.floor(Math.random() * range.max / 2) + 1;
      num1 = num2 * answer;
      break;
    default:
      num1 = 1;
      num2 = 1;
      answer = 2;
      actualOperation = 'addition';
  }

  return {
    id: Math.random().toString(36).substr(2, 9),
    num1,
    num2,
    operation: actualOperation,
    answer
  };
};

export const getOperationSymbol = (operation: Operation): string => {
  switch (operation) {
    case 'addition': return '+';
    case 'subtraction': return '-';
    case 'multiplication': return '×';
    case 'division': return '÷';
    default: return '+';
  }
};

export const getOperationName = (operation: Operation): string => {
  switch (operation) {
    case 'addition': return 'Penjumlahan';
    case 'subtraction': return 'Pengurangan';
    case 'multiplication': return 'Perkalian';
    case 'division': return 'Pembagian';
    case 'mixed': return 'Campuran';
    default: return 'Penjumlahan';
  }
};