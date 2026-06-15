import { NextRequest, NextResponse } from 'next/server';
import { SYSTEM_PROMPT, buildUserPrompt, ArticleType } from '@/data/prompts';

export async function POST(req: NextRequest) {
  try {
    const { topic, type, apiKey: clientApiKey } = await req.json();

    if (!topic || !type) {
      return NextResponse.json({ error: 'Please enter a topic and type.' }, { status: 400 });
    }

    // Use key from client if provided, otherwise fall back to env
    const apiKey = clientApiKey || process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'API key is not configured.' }, { status: 500 });
    }

    const userPrompt = buildUserPrompt(topic, type as ArticleType);

    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 16000,
        system: SYSTEM_PROMPT,
        messages: [{ role: 'user', content: userPrompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      const msg = (err as { error?: { message?: string } }).error?.message || `HTTP ${response.status}`;
      return NextResponse.json({ error: msg }, { status: 500 });
    }

    const data = await response.json() as {
      content: Array<{ type: string; text?: string }>;
    };

    const html = data.content
      .filter((b) => b.type === 'text')
      .map((b) => b.text || '')
      .join('');

    return NextResponse.json({ html });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}