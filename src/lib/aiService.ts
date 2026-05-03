// AI 服务 - 处理与支持 OpenAI 协议的大模型的交互
export interface AIResponse {
  answer: string;
  isCorrect: boolean;
  reasoning?: string;
}

export class AIService {
  private apiKey: string;
  private baseUrl: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_OPENAI_API_KEY || '';
    this.baseUrl = process.env.NEXT_PUBLIC_OPENAI_BASE_URL || 'https://api.openai.com/v1';
  }

  /**
   * 向 AI 提问，判断是否接近真相
   */
  async askQuestion(
    question: string,
    puzzleStory: string,
    puzzleTruth: string,
    previousQuestions: Array<{ question: string; answer: string }>,
    answerStyle: 'detailed' | 'simple' = 'detailed'
  ): Promise<AIResponse> {
    try {
      const styleInstruction = answerStyle === 'simple' 
        ? '请用简短的方式回答，只回答"是"、"否"或"不重要"。'
        : '请给出详细的解释和引导，帮助玩家推理。';

      const systemPrompt = `你是一个海龟汤游戏的主持人。玩家会向你提问来猜测真相。

游戏规则：
1. 根据真相来判断玩家的问题，并给出准确的答案
2. ${styleInstruction}
3. 如果玩家的问题直接猜中了关键真相，回答"恭喜你猜对了！"并揭晓答案
4. 保持神秘感，不要直接透露答案

谜题故事：${puzzleStory}

真相：${puzzleTruth}

之前的问答记录：
${previousQuestions.map((q, i) => `${i + 1}. Q: ${q.question}\n   A: ${q.answer}`).join('\n')}

现在玩家问：${question}

请你作为主持人回答这个问题。如果玩家猜中了关键真相，请回复"恭喜你猜对了！真相是：[真相内容]"`;

      const response = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          question,
          systemPrompt,
        }),
      });

      if (!response.ok) {
        throw new Error('AI 服务请求失败');
      }

      const data = await response.json();
      
      // 判断是否猜对了
      const isCorrect = data.answer.includes('恭喜你猜对了') || 
                       data.answer.includes('答对了') ||
                       data.answer.includes('正确');

      return {
        answer: data.answer,
        isCorrect,
        reasoning: data.reasoning,
      };
    } catch (error) {
      console.error('AI 服务错误:', error);
      return {
        answer: '抱歉，AI 服务暂时不可用，请稍后再试。',
        isCorrect: false,
      };
    }
  }

  /**
   * 获取提示
   */
  async getHint(puzzleStory: string, puzzleTruth: string, hintNumber: number): Promise<string> {
    try {
      const systemPrompt = `你是一个海龟汤游戏的主持人。请根据谜题故事和真相，给出第 ${hintNumber} 个提示。

谜题故事：${puzzleStory}
真相：${puzzleTruth}

请给出一个循序渐进的提示（不要直接说出答案）：`;

      const response = await fetch('/api/ai/hint', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          systemPrompt,
        }),
      });

      if (!response.ok) {
        throw new Error('AI 服务请求失败');
      }

      const data = await response.json();
      return data.hint;
    } catch (error) {
      console.error('AI 服务错误:', error);
      return '提示功能暂时不可用';
    }
  }
}

export const aiService = new AIService();
