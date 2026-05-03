'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Puzzle } from '@/types/game';
import { puzzles } from '@/data/puzzles';
import PuzzleCard from '@/components/PuzzleCard';
import GameBoard from '@/components/GameBoard';

export default function Home() {
  const [selectedPuzzle, setSelectedPuzzle] = useState<Puzzle | null>(null);
  const [filter, setFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [showGenerateModal, setShowGenerateModal] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPuzzle, setGeneratedPuzzle] = useState<Puzzle | null>(null);
  const [generateDifficulty, setGenerateDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');

  // 监听滚动，显示/隐藏返回顶部按钮
  useEffect(() => {
    const handleScroll = () => {
      if (window.pageYOffset > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 滚动到顶部
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // AI 生成海龟汤
  const generatePuzzle = async () => {
    setIsGenerating(true);
    setGeneratedPuzzle(null);
    
    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          difficulty: generateDifficulty,
        }),
      });

      const data = await response.json();

      if (data.success && data.puzzle) {
        setGeneratedPuzzle(data.puzzle);
      } else {
        alert(data.error || 'AI 生成失败，请稍后再试');
      }
    } catch (error) {
      console.error('生成海龟汤失败:', error);
      alert('AI 服务暂时不可用，请稍后再试');
    } finally {
      setIsGenerating(false);
    }
  };

  // 开始玩生成的谜题
  const playGeneratedPuzzle = () => {
    if (generatedPuzzle) {
      setSelectedPuzzle(generatedPuzzle);
      setShowGenerateModal(false);
      setGeneratedPuzzle(null);
    }
  };

  const filteredPuzzles = filter === 'all' 
    ? puzzles 
    : puzzles.filter(p => p.difficulty === filter);

  if (selectedPuzzle) {
    return <GameBoard puzzle={selectedPuzzle} onBack={() => setSelectedPuzzle(null)} />;
  }

  return (
    <>
      <main className="min-h-screen bg-gradient-to-br from-ocean-50 via-blue-50 to-purple-50 relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute top-40 right-10 w-72 h-72 bg-yellow-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-32 left-1/2 w-72 h-72 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      {/* 头部 */}
      <div className="bg-gradient-to-br from-cyan-500 via-blue-500 to-purple-600 text-white py-12 px-4 shadow-2xl relative z-10 overflow-hidden">
        {/* 动态背景装饰 */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full -ml-48 -mt-48 animate-blob"></div>
          <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -mr-48 -mt-24 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-white/10 rounded-full -ml-48 -mb-48 animate-blob animation-delay-4000"></div>
        </div>
        
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="text-center mb-6">
            <div className="inline-block mb-4">
              <Image 
                src="/logo.png" 
                alt="海龟汤游戏"
                width={96}
                height={96}
                className="mx-auto float-animation drop-shadow-2xl"
                priority
              />
            </div>
            <h1 className="text-5xl md:text-6xl font-extrabold mb-4 animate-fade-in drop-shadow-lg">
              海龟汤游戏
            </h1>
            <div className="inline-block px-6 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-4">
              <p className="text-white text-lg md:text-xl font-medium animate-slide-up">
                Lateral Thinking Puzzles
              </p>
            </div>
            <p className="text-white/90 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              🧩 通过提问，推理出隐藏在故事背后的真相
            </p>
            <div className="mt-6 flex justify-center gap-4 flex-wrap">
              <div className="glass-effect px-4 py-2 rounded-lg">
                <span className="text-2xl">🎯</span>
                <span className="ml-2 text-sm">逻辑推理</span>
              </div>
              <div className="glass-effect px-4 py-2 rounded-lg">
                <span className="text-2xl">🧠</span>
                <span className="ml-2 text-sm">烧脑益智</span>
              </div>
              <div className="glass-effect px-4 py-2 rounded-lg">
                <span className="text-2xl">✨</span>
                <span className="ml-2 text-sm">趣味横生</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 游戏规则 - 移到选择难度前面 */}
      <div className="max-w-4xl mx-auto px-4 pt-8 pb-4 relative z-10">
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl p-8 fade-in-up">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 flex items-center justify-center">
            <span className="text-3xl mr-3">📖</span>
            游戏规则
          </h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 hover:shadow-lg transition-all">
              <div className="flex items-start">
                <div className="bg-purple-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg mr-4 flex-shrink-0">
                  1
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">选择题目</h4>
                  <p className="text-gray-600 text-sm">从精选题库中挑选一个你感兴趣的海龟汤谜题</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-6 hover:shadow-lg transition-all">
              <div className="flex items-start">
                <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg mr-4 flex-shrink-0">
                  2
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">提出问题</h4>
                  <p className="text-gray-600 text-sm">通过封闭式问题（只能回答是/否）来推理真相</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-yellow-50 to-orange-50 rounded-2xl p-6 hover:shadow-lg transition-all">
              <div className="flex items-start">
                <div className="bg-yellow-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg mr-4 flex-shrink-0">
                  3
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">使用提示</h4>
                  <p className="text-gray-600 text-sm">卡住时可以查看提示，但会降低挑战乐趣哦</p>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 hover:shadow-lg transition-all">
              <div className="flex items-start">
                <div className="bg-green-500 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold text-lg mr-4 flex-shrink-0">
                  4
                </div>
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">揭晓真相</h4>
                  <p className="text-gray-600 text-sm">推理完成后，点击按钮查看完整答案和解析</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 过滤器 */}
      <div className="max-w-4xl mx-auto px-4 py-4 relative z-10">
        <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl p-6 mb-8 scale-in">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-4">
            <h2 className="text-xl font-bold text-gray-800 flex items-center">
              <span className="text-2xl mr-2">🎲</span>
              选择难度
            </h2>
            <button
              onClick={() => setShowGenerateModal(true)}
              className="bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:shadow-xl transition-all flex items-center gap-2 pulse-glow whitespace-nowrap"
            >
              <span className="text-lg">✨</span>
              AI 生成
            </button>
          </div>
          {/* 移动端使用网格布局，桌面端使用弹性布局 */}
          <div className="grid grid-cols-2 md:flex md:flex-wrap md:justify-center gap-3 mb-4">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-3 rounded-2xl font-bold text-sm whitespace-nowrap touch-feedback transition-all btn-enhanced ${
                filter === 'all'
                  ? 'bg-gradient-to-r from-ocean-500 to-primary-500 text-white shadow-lg scale-105'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105'
              }`}
            >
              <span className="mr-1">🌟</span>
              全部 ({puzzles.length})
            </button>
            <button
              onClick={() => setFilter('easy')}
              className={`px-4 py-3 rounded-2xl font-bold text-sm whitespace-nowrap touch-feedback transition-all btn-enhanced ${
                filter === 'easy'
                  ? 'bg-gradient-to-r from-green-400 to-green-600 text-white shadow-lg scale-105'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105'
              }`}
            >
              <span className="mr-1">😊</span>
              简单 ({puzzles.filter(p => p.difficulty === 'easy').length})
            </button>
            <button
              onClick={() => setFilter('medium')}
              className={`px-4 py-3 rounded-2xl font-bold text-sm whitespace-nowrap touch-feedback transition-all btn-enhanced ${
                filter === 'medium'
                  ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg scale-105'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105'
              }`}
            >
              <span className="mr-1">🤔</span>
              中等 ({puzzles.filter(p => p.difficulty === 'medium').length})
            </button>
            <button
              onClick={() => setFilter('hard')}
              className={`px-4 py-3 rounded-2xl font-bold text-sm whitespace-nowrap touch-feedback transition-all btn-enhanced ${
                filter === 'hard'
                  ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg scale-105'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200 hover:scale-105'
              }`}
            >
              <span className="mr-1">😈</span>
              困难 ({puzzles.filter(p => p.difficulty === 'hard').length})
            </button>
          </div>
          <div className="text-center mt-4 text-sm text-gray-500">
            共 {filteredPuzzles.length} 题
          </div>
        </div>

        {/* 题目网格 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-8">
          {filteredPuzzles.map((puzzle, index) => (
            <div 
              key={puzzle.id}
              className="fade-in-up"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <PuzzleCard
                puzzle={puzzle}
                onSelect={setSelectedPuzzle}
              />
            </div>
          ))}
        </div>

        {filteredPuzzles.length === 0 && (
          <div className="text-center py-20 scale-in">
            <div className="text-8xl mb-6 float-animation">🤔</div>
            <p className="text-gray-500 text-2xl font-bold mb-2">暂无符合条件的题目</p>
            <p className="text-gray-400">试试切换其他难度吧</p>
          </div>
        )}
      </div>

      {/* 页脚 */}
      <footer className="bg-gradient-to-r from-gray-800 to-gray-900 text-white py-8 mt-12 relative z-10">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <div className="mb-4 flex justify-center">
            <Image 
              src="/logo.png" 
              alt="海龟汤Logo"
              width={64}
              height={64}
              className="object-contain"
            />
          </div>
          <p className="text-lg font-semibold mb-2">海龟汤游戏</p>
          <p className="text-sm text-gray-400 mb-4">
            锻炼你的逻辑思维与推理能力
          </p>
          <div className="flex justify-center gap-6 text-xs text-gray-500">
            <span>© 2025 海龟汤游戏</span>
            <span>•</span>
            <span>趣味推理</span>
            <span>•</span>
            <span>益智烧脑</span>
          </div>
        </div>
      </footer>
    </main>

      {/* 返回顶部按钮 - 固定在右下角 */}
      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-6 right-6 z-[9999] bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 text-white w-14 h-14 rounded-full shadow-2xl hover:shadow-cyan-500/50 hover:scale-110 active:scale-95 transition-all duration-300 flex items-center justify-center"
          aria-label="返回顶部"
          title="返回顶部"
        >
          <svg 
            className="w-6 h-6" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2.5} 
              d="M5 15l7-7 7 7" 
            />
          </svg>
        </button>
      )}

      {/* AI 生成对话框 */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[10000] flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-3xl shadow-2xl max-w-lg w-full p-8 animate-scale-in relative">
            {/* 关闭按钮 */}
            <button
              onClick={() => {
                setShowGenerateModal(false);
                setGeneratedPuzzle(null);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center mb-6">
              <div className="text-6xl mb-4 animate-bounce">✨</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-2">AI 生成海龟汤</h3>
              <p className="text-gray-600 text-sm">让 AI 为你创作一个全新的谜题</p>
            </div>

            {!generatedPuzzle ? (
              <>
                {/* 选择难度 */}
                <div className="mb-6">
                  <label className="block text-sm font-bold text-gray-700 mb-3">选择难度</label>
                  <div className="grid grid-cols-3 gap-3">
                    <button
                      onClick={() => setGenerateDifficulty('easy')}
                      className={`py-3 rounded-xl font-bold text-sm transition-all ${
                        generateDifficulty === 'easy'
                          ? 'bg-gradient-to-r from-green-400 to-green-600 text-white shadow-lg scale-105'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <div className="text-2xl mb-1">😊</div>
                      简单
                    </button>
                    <button
                      onClick={() => setGenerateDifficulty('medium')}
                      className={`py-3 rounded-xl font-bold text-sm transition-all ${
                        generateDifficulty === 'medium'
                          ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-white shadow-lg scale-105'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <div className="text-2xl mb-1">🤔</div>
                      中等
                    </button>
                    <button
                      onClick={() => setGenerateDifficulty('hard')}
                      className={`py-3 rounded-xl font-bold text-sm transition-all ${
                        generateDifficulty === 'hard'
                          ? 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg scale-105'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      <div className="text-2xl mb-1">😈</div>
                      困难
                    </button>
                  </div>
                </div>

                {/* 生成按钮 */}
                <button
                  onClick={generatePuzzle}
                  disabled={isGenerating}
                  className="w-full bg-gradient-to-r from-purple-500 via-pink-500 to-red-500 text-white font-bold py-4 rounded-2xl hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                >
                  {isGenerating ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                      <span>AI 正在创作中...</span>
                    </>
                  ) : (
                    <>
                      <span className="text-xl">🎨</span>
                      <span>开始生成</span>
                    </>
                  )}
                </button>
              </>
            ) : (
              <>
                {/* 显示生成的谜题 */}
                <div className="mb-6 max-h-96 overflow-y-auto custom-scrollbar">
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 mb-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-bold text-lg text-gray-800">{generatedPuzzle.title}</h4>
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        generatedPuzzle.difficulty === 'easy' ? 'bg-green-100 text-green-700' :
                        generatedPuzzle.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {generatedPuzzle.difficulty === 'easy' ? '😊 简单' :
                         generatedPuzzle.difficulty === 'medium' ? '🤔 中等' :
                         '😈 困难'}
                      </span>
                    </div>
                    <p className="text-gray-700 leading-relaxed mb-3">{generatedPuzzle.story}</p>
                    <div className="flex gap-2 flex-wrap">
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-lg text-xs font-medium">
                        {generatedPuzzle.category}
                      </span>
                      {generatedPuzzle.tags.map((tag, i) => (
                        <span key={i} className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* 操作按钮 */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => {
                      setGeneratedPuzzle(null);
                      generatePuzzle();
                    }}
                    className="bg-gray-100 text-gray-700 font-bold py-3 rounded-xl hover:bg-gray-200 transition-all"
                  >
                    🔄 重新生成
                  </button>
                  <button
                    onClick={playGeneratedPuzzle}
                    className="bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 text-white font-bold py-3 rounded-xl hover:shadow-xl transition-all"
                  >
                    🎮 开始游戏
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
