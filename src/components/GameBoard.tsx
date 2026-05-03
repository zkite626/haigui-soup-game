'use client';

import { useState } from 'react';
import { Puzzle, QuestionRecord } from '@/types/game';
import { aiService } from '@/lib/aiService';

interface GameBoardProps {
  puzzle: Puzzle;
  onBack: () => void;
}

export default function GameBoard({ puzzle, onBack }: GameBoardProps) {
  const [hintsRevealed, setHintsRevealed] = useState<number[]>([]);
  const [questions, setQuestions] = useState<QuestionRecord[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [showTruth, setShowTruth] = useState(false);
  const [startTime] = useState(Date.now());
  const [isAIThinking, setIsAIThinking] = useState(false);
  const [answerStyle, setAnswerStyle] = useState<'detailed' | 'simple'>('detailed'); // 详细 or 简短

  const revealHint = (index: number) => {
    if (!hintsRevealed.includes(index)) {
      setHintsRevealed([...hintsRevealed, index]);
    }
  };

  const askQuestion = async () => {
    if (!currentQuestion.trim()) return;

    setIsAIThinking(true);
    try {
      const aiResponse = await aiService.askQuestion(
        currentQuestion,
        puzzle.story,
        puzzle.truth,
        questions,
        answerStyle // 传入回答风格
      );

      const newQuestion: QuestionRecord = {
        id: Date.now(),
        question: currentQuestion,
        answer: aiResponse.answer,
        timestamp: Date.now(),
      };

      setQuestions([...questions, newQuestion]);
      setCurrentQuestion('');

      // 如果 AI 判断玩家猜对了，自动显示真相
      if (aiResponse.isCorrect) {
        setTimeout(() => {
          setShowTruth(true);
        }, 1000);
      }
    } catch (error) {
      console.error('AI 问答失败:', error);
      alert('AI 服务暂时不可用，请稍后再试');
    } finally {
      setIsAIThinking(false);
    }
  };

  const revealTruth = () => {
    setShowTruth(true);
  };

  const getPlayTime = () => {
    const seconds = Math.floor((Date.now() - startTime) / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-ocean-50 via-primary-50 to-purple-50 p-4 pb-20 relative overflow-hidden">
      {/* 背景装饰 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-10 left-5 w-64 h-64 bg-purple-200 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-blob"></div>
        <div className="absolute top-20 right-5 w-64 h-64 bg-yellow-200 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-blob animation-delay-2000"></div>
        <div className="absolute bottom-10 left-1/3 w-64 h-64 bg-pink-200 rounded-full mix-blend-multiply filter blur-xl opacity-60 animate-blob animation-delay-4000"></div>
      </div>
      
      {/* 头部 */}
      <div className="max-w-2xl mx-auto mb-6 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={onBack}
            className="flex items-center bg-white/80 backdrop-blur-sm text-ocean-600 hover:text-ocean-700 hover:bg-white font-semibold px-5 py-3 rounded-2xl shadow-lg hover:shadow-xl touch-feedback transition-all"
          >
            <svg className="w-6 h-6 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            返回
          </button>
          <div className="bg-white/80 backdrop-blur-sm px-5 py-3 rounded-2xl shadow-lg font-medium text-gray-700 flex items-center gap-2">
            <span className="text-xl">⏱️</span>
            <span className="font-mono font-bold text-ocean-600">{getPlayTime()}</span>
          </div>
        </div>

        {/* 题目卡片 */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-8 mb-6 animate-fade-in relative overflow-hidden">
          {/* 装饰元素 */}
          <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full -mr-20 -mt-20 opacity-50"></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                {puzzle.title}
              </h2>
              <span className={`text-sm font-bold px-4 py-2 rounded-full text-white shadow-lg ${
                puzzle.difficulty === 'easy' ? 'bg-gradient-to-r from-green-400 to-emerald-500' :
                puzzle.difficulty === 'medium' ? 'bg-gradient-to-r from-yellow-400 to-orange-500' : 
                'bg-gradient-to-r from-red-500 to-pink-600'
              }`}>
                {puzzle.difficulty === 'easy' ? '😊 简单' :
                 puzzle.difficulty === 'medium' ? '🤔 中等' : '😈 困难'}
              </span>
            </div>
            
            <div className="bg-gradient-to-br from-ocean-50 to-primary-50 rounded-2xl p-6 mb-5 border-2 border-ocean-100">
              <p className="text-gray-800 text-lg leading-relaxed font-medium">{puzzle.story}</p>
            </div>

            {/* 统计信息 */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-4 text-center border border-purple-100">
                <div className="text-3xl font-bold text-purple-600 mb-1">{questions.length}</div>
                <div className="text-sm text-gray-600 font-medium flex items-center justify-center">
                  <span className="mr-1">💬</span>
                  提问次数
                </div>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-2xl p-4 text-center border border-blue-100">
                <div className="text-3xl font-bold text-blue-600 mb-1">{hintsRevealed.length}/{puzzle.hints.length}</div>
                <div className="text-sm text-gray-600 font-medium flex items-center justify-center">
                  <span className="mr-1">💡</span>
                  已用提示
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 提示区域 */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-6 mb-6 animate-slide-up">
          <h3 className="text-xl font-bold text-gray-800 mb-5 flex items-center">
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 p-2 rounded-xl mr-3">
              <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.34.208-.646.477-.859a4 4 0 10-4.954 0c.27.213.462.519.476.859h4.002z" />
              </svg>
            </div>
            提示系统
          </h3>
          
          <div className="space-y-3">
            {puzzle.hints.map((hint, index) => (
              <div key={index}>
                {hintsRevealed.includes(index) ? (
                  <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-l-4 border-yellow-400 p-5 rounded-r-2xl animate-fade-in shadow-md">
                    <div className="flex items-start">
                      <span className="text-2xl mr-3">💡</span>
                      <p className="text-gray-800 font-medium leading-relaxed">{hint}</p>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => revealHint(index)}
                    className="w-full bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold py-4 px-6 rounded-2xl hover:from-yellow-500 hover:to-orange-600 touch-feedback transition-all shadow-lg hover:shadow-xl btn-enhanced flex items-center justify-center gap-2"
                  >
                    <span className="text-xl">🔒</span>
                    查看提示 {index + 1}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 问答区域 */}
        <div className="bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-6 mb-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-xl font-bold text-gray-800 flex items-center">
              <div className="bg-gradient-to-r from-ocean-400 to-blue-500 p-2 rounded-xl mr-3">
                <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10c0 3.866-3.582 7-8 7a8.841 8.841 0 01-4.083-.98L2 17l1.338-3.123C2.493 12.767 2 11.434 2 10c0-3.866 3.582-7 8-7s8 3.134 8 7zM7 9H5v2h2V9zm8 0h-2v2h2V9zM9 9h2v2H9V9z" clipRule="evenodd" />
                </svg>
              </div>
              AI 智能问答
            </h3>

            {/* 回答风格切换 */}
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600 font-medium">回答风格</span>
              <button
                onClick={() => setAnswerStyle(answerStyle === 'detailed' ? 'simple' : 'detailed')}
                className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
                  answerStyle === 'detailed' ? 'bg-gradient-to-r from-cyan-500 to-blue-500' : 'bg-gradient-to-r from-green-500 to-emerald-500'
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 w-6 h-6 bg-white rounded-full shadow-md transition-transform duration-300 flex items-center justify-center text-xs ${
                    answerStyle === 'detailed' ? 'translate-x-7' : 'translate-x-0'
                  }`}
                >
                  {answerStyle === 'detailed' ? '📝' : '✓'}
                </div>
              </button>
              <span className="text-xs text-gray-500">
                {answerStyle === 'detailed' ? '详细' : '简短'}
              </span>
            </div>
          </div>

          {/* 模式说明 */}
          <div className="mb-4 bg-gradient-to-r from-cyan-50 to-blue-50 border border-cyan-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🤖</span>
              <div className="flex-1">
                <p className="text-sm text-gray-700 font-medium mb-1">AI 智能问答已启用</p>
                <p className="text-xs text-gray-600">
                  {answerStyle === 'detailed' 
                    ? 'AI 会详细解释并引导你推理，当你接近真相时会自动揭晓答案！' 
                    : 'AI 会简短回答"是"、"否"或"不重要"，让你更快速地推理！'}
                </p>
              </div>
            </div>
          </div>

          {/* 提问输入 */}
          <div className="mb-5">
            <textarea
              value={currentQuestion}
              onChange={(e) => setCurrentQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  askQuestion();
                }
              }}
              placeholder="💭 输入你的问题... (按 Enter 发送)"
              className="w-full border-2 border-gray-200 rounded-2xl p-5 focus:border-ocean-400 focus:ring-2 focus:ring-ocean-200 focus:outline-none resize-none text-gray-700 font-medium transition-all"
              rows={3}
              disabled={isAIThinking}
            />
            
            {/* AI 思考中提示 */}
            {isAIThinking && (
              <div className="mt-4 flex items-center justify-center gap-3 text-cyan-600">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-600"></div>
                <span className="font-medium">AI 正在思考...</span>
              </div>
            )}

            {/* 提问按钮 */}
            <button
              onClick={() => askQuestion()}
              disabled={!currentQuestion.trim() || isAIThinking}
              className="w-full mt-4 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 text-white font-bold py-4 rounded-2xl hover:shadow-xl touch-feedback transition-all btn-enhanced flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-xl">🤖</span>
              向 AI 提问
            </button>
          </div>

          {/* 问题列表 */}
          <div className="space-y-3 max-h-80 overflow-y-auto custom-scrollbar">
            {questions.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-lg">还没有提问记录</p>
                <p className="text-sm mt-2">开始提问来解开谜题吧！</p>
              </div>
            ) : (
              questions.slice().reverse().map((q) => {
                // 判断是否为简短回答（是/否/不重要）
                const isSimpleAnswer = ['是', '是的', '不是', '否', '不重要', '无关'].some(word => 
                  q.answer.trim() === word || q.answer.trim() === word + '。'
                );
                
                const borderColor = q.answer.includes('是') && isSimpleAnswer ? '#10b981' : 
                                   (q.answer.includes('不是') || q.answer.includes('否')) && isSimpleAnswer ? '#ef4444' : 
                                   q.answer.includes('不重要') && isSimpleAnswer ? '#6b7280' : '#3b82f6';
                
                const bgGradient = q.answer.includes('是') && isSimpleAnswer ? 'linear-gradient(to right, #f0fdf4, #dcfce7)' : 
                                  (q.answer.includes('不是') || q.answer.includes('否')) && isSimpleAnswer ? 'linear-gradient(to right, #fef2f2, #fee2e2)' : 
                                  q.answer.includes('不重要') && isSimpleAnswer ? 'linear-gradient(to right, #f9fafb, #f3f4f6)' :
                                  'linear-gradient(to right, #eff6ff, #dbeafe)';

                return (
                  <div key={q.id} className="border-l-4 p-4 rounded-r-2xl bg-gradient-to-r shadow-md hover:shadow-lg transition-shadow" style={{
                    borderColor,
                    backgroundImage: bgGradient
                  }}>
                    <p className="text-gray-800 font-medium mb-2 flex items-start gap-2">
                      <span className="text-gray-500 mt-0.5">Q:</span>
                      <span className="flex-1">{q.question}</span>
                    </p>
                    <div className="flex items-start gap-2 mt-3">
                      <span className={`${isSimpleAnswer ? 'text-gray-500' : 'text-blue-500'} mt-0.5`}>A:</span>
                      {isSimpleAnswer ? (
                        <span className={`text-sm font-bold px-3 py-1.5 rounded-lg inline-flex items-center gap-1 ${
                          q.answer.includes('是') ? 'bg-green-100 text-green-700 border border-green-300' :
                          (q.answer.includes('不是') || q.answer.includes('否')) ? 'bg-red-100 text-red-700 border border-red-300' :
                          'bg-gray-200 text-gray-700 border border-gray-400'
                        }`}>
                          {q.answer.includes('是') ? '✓ 是' : 
                           (q.answer.includes('不是') || q.answer.includes('否')) ? '✗ 否' : 
                           '⊘ 不重要'}
                        </span>
                      ) : (
                        <div className="flex-1 text-gray-700 text-sm leading-relaxed bg-white/50 rounded-lg p-3 border border-blue-200">
                          {q.answer.includes('恭喜') && <span className="text-xl mr-2">🎉</span>}
                          {q.answer}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* 真相按钮 */}
        {!showTruth ? (
          <button
            onClick={revealTruth}
            className="w-full bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 text-white font-bold py-5 px-8 rounded-3xl hover:from-purple-700 hover:via-pink-700 hover:to-red-700 touch-feedback shadow-2xl text-xl transform hover:scale-105 transition-all btn-enhanced pulse-glow flex items-center justify-center gap-3"
          >
            <span className="text-3xl">🎭</span>
            揭晓真相
          </button>
        ) : (
          <div className="bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 rounded-3xl shadow-2xl p-8 text-white animate-fade-in relative overflow-hidden">
            {/* 装饰元素 */}
            <div className="absolute inset-0 bg-white/10 backdrop-blur-sm"></div>
            
            <div className="relative z-10">
              <h3 className="text-3xl font-bold mb-6 flex items-center justify-center">
                <span className="text-5xl mr-4 animate-bounce">🎭</span>
                真相大白
              </h3>
              <div className="bg-white/20 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30 mb-6">
                <p className="text-xl leading-relaxed font-medium">{puzzle.truth}</p>
              </div>
              <div className="bg-white/10 rounded-2xl p-5 mb-6">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-3xl font-bold mb-1">{getPlayTime()}</div>
                    <div className="text-sm text-white/80">⏱️ 游戏用时</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold mb-1">{questions.length}</div>
                    <div className="text-sm text-white/80">💬 提问次数</div>
                  </div>
                  <div>
                    <div className="text-3xl font-bold mb-1">{hintsRevealed.length}</div>
                    <div className="text-sm text-white/80">💡 使用提示</div>
                  </div>
                </div>
              </div>
              <div className="text-center">
                <button
                  onClick={onBack}
                  className="bg-white text-purple-600 font-bold py-4 px-10 rounded-2xl hover:bg-gray-100 touch-feedback shadow-xl hover:shadow-2xl transition-all transform hover:scale-105"
                >
                  🏠 返回选题
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
