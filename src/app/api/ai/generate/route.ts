import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { difficulty } = await request.json();

    const apiKey = process.env.OPENAI_API_KEY || '';
    const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    const model = process.env.AI_MODEL || 'gpt-3.5-turbo';

    const difficultyMap = {
      easy: '简单',
      medium: '中等',
      hard: '困难'
    };

    const difficultyText = difficultyMap[difficulty as keyof typeof difficultyMap] || '中等';

    const systemPrompt = `你是一个海龟汤谜题创作大师。请创作一个${difficultyText}难度的海龟汤谜题。

要求：
1. 故事要简短有趣，控制在50-100字
2. 真相要出人意料，有逻辑性
3. 难度要符合"${difficultyText}"级别
4. 必须包含3个循序渐进的提示
5. 分类从以下选择：经典、推理、恐怖、智慧、感人
6. 添加2-3个相关标签

请严格按照以下JSON格式输出（不要有任何其他文字）：
{
  "title": "谜题标题",
  "story": "故事内容（简短有趣）",
  "truth": "真相（详细完整的解答）",
  "difficulty": "${difficulty}",
  "category": "分类",
  "hints": [
    "提示1（最模糊）",
    "提示2（稍微明确）",
    "提示3（接近答案）"
  ],
  "tags": ["标签1", "标签2", "标签3"]
}`;

    // 调用支持 OpenAI 协议的大模型
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model,
        messages: [
          {
            role: 'user',
            content: systemPrompt,
          },
        ],
        stream: false,
        temperature: 0.9,
      }),
    });

    if (!response.ok) {
      throw new Error(`API 请求失败: ${response.statusText}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || '';

    // 尝试解析 JSON
    let puzzle;
    try {
      // 提取 JSON 内容（可能包含在代码块中）
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        puzzle = JSON.parse(jsonMatch[0]);
      } else {
        puzzle = JSON.parse(content);
      }
    } catch (parseError) {
      console.error('JSON 解析失败:', content);
      throw new Error('AI 生成的内容格式不正确');
    }

    // 添加 ID 和时间戳
    puzzle.id = Date.now();
    puzzle.difficulty = difficulty;

    return NextResponse.json({
      puzzle,
      success: true,
    });
  } catch (error) {
    console.error('AI 生成海龟汤失败:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : '生成失败，请稍后再试',
        success: false,
      },
      { status: 500 }
    );
  }
}
