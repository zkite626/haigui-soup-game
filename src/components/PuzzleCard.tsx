'use client';

import { Puzzle } from '@/types/game';

interface PuzzleCardProps {
  puzzle: Puzzle;
  onSelect: (puzzle: Puzzle) => void;
}

const difficultyColors = {
  easy: 'bg-gradient-to-r from-green-400 to-emerald-500',
  medium: 'bg-gradient-to-r from-yellow-400 to-orange-500',
  hard: 'bg-gradient-to-r from-red-500 to-pink-600',
};

const difficultyText = {
  easy: '简单',
  medium: '中等',
  hard: '困难',
};

const difficultyEmoji = {
  easy: '😊',
  medium: '🤔',
  hard: '😈',
};

const categoryColors: { [key: string]: string } = {
  '经典': 'bg-purple-100 text-purple-700',
  '推理': 'bg-blue-100 text-blue-700',
  '恐怖': 'bg-red-100 text-red-700',
  '误会': 'bg-yellow-100 text-yellow-700',
  '智慧': 'bg-green-100 text-green-700',
  '感人': 'bg-pink-100 text-pink-700',
};

export default function PuzzleCard({ puzzle, onSelect }: PuzzleCardProps) {
  const categoryColor = categoryColors[puzzle.category] || 'bg-gray-100 text-gray-700';
  
  return (
    <div
      onClick={() => onSelect(puzzle)}
      className="game-card touch-feedback bg-white rounded-3xl shadow-xl p-6 cursor-pointer transform transition-all hover:shadow-2xl relative overflow-hidden group"
    >
      {/* 背景装饰 */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-100 to-cyan-100 rounded-full -ml-12 -mb-12 opacity-50 group-hover:scale-150 transition-transform duration-500"></div>
      
      <div className="relative z-10">
        {/* 难度标签 */}
        <div className="flex items-center justify-between mb-4">
          <span className={`${difficultyColors[puzzle.difficulty]} text-white text-sm font-bold px-4 py-2 rounded-full shadow-md flex items-center gap-1`}>
            <span>{difficultyEmoji[puzzle.difficulty]}</span>
            {difficultyText[puzzle.difficulty]}
          </span>
          <span className={`text-sm font-medium px-4 py-2 rounded-full ${categoryColor}`}>
            {puzzle.category}
          </span>
        </div>

        {/* 标题 */}
        <h3 className="text-2xl font-bold text-gray-800 mb-4 line-clamp-2 group-hover:text-purple-600 transition-colors">
          {puzzle.title}
        </h3>

        {/* 故事预览 */}
        <div className="bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl p-4 mb-4">
          <p className="text-gray-700 text-sm leading-relaxed line-clamp-3">
            {puzzle.story}
          </p>
        </div>

        {/* 标签 */}
        <div className="flex flex-wrap gap-2 mb-4">
          {puzzle.tags.slice(0, 3).map((tag, index) => (
            <span
              key={index}
              className="text-xs font-medium text-ocean-700 bg-ocean-50 px-3 py-1.5 rounded-lg border border-ocean-200 hover:bg-ocean-100 transition-colors"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* 提示数量 */}
        <div className="flex items-center justify-between pt-3 border-t border-gray-100">
          <div className="text-xs text-gray-500 flex items-center">
            <svg className="w-4 h-4 mr-1.5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
            {puzzle.hints.length} 个提示
          </div>
          <div className="text-xs font-medium text-purple-600 flex items-center group-hover:translate-x-1 transition-transform">
            开始游戏
            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
