// 游戏题目类型定义
export interface Puzzle {
  id: number;
  title: string;
  story: string;
  truth: string;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  hints: string[];
  tags: string[];
}

// 游戏状态类型
export interface GameState {
  currentPuzzle: Puzzle | null;
  hintsUsed: number;
  questionsAsked: number;
  startTime: number | null;
  endTime: number | null;
  isRevealed: boolean;
}

// 问题记录类型
export interface QuestionRecord {
  id: number;
  question: string;
  answer: string; // 改为 string 类型以支持 AI 回答
  timestamp: number;
}
