import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { question, systemPrompt } = await request.json();

    const apiKey = process.env.OPENAI_API_KEY || '';
    const baseUrl = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
    const model = process.env.AI_MODEL || 'gpt-3.5-turbo';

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
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: question,
          },
        ],
        stream: false,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      throw new Error(`API 请求失败: ${response.statusText}`);
    }

    const data = await response.json();
    
    // 提取回答内容
    const answer = data.choices?.[0]?.message?.content || '无法获取回答';
    const reasoning = data.choices?.[0]?.message?.reasoning_content || '';

    return NextResponse.json({
      answer,
      reasoning,
      success: true,
    });
  } catch (error) {
    console.error('AI API 错误:', error);
    return NextResponse.json(
      {
        error: '服务暂时不可用',
        success: false,
      },
      { status: 500 }
    );
  }
}
