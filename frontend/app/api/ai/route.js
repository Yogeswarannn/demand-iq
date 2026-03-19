import { NextResponse } from 'next/server';

export async function POST(req) {
  const { messages, system } = await req.json();

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 1024,
      messages: [
        { role: 'system', content: system },
        ...messages,
      ],
    }),
  });

  const data = await response.json();
  console.log('Groq response:', JSON.stringify(data));

  if (data.error) {
    return NextResponse.json({ text: `Error: ${data.error.message}` });
  }

  return NextResponse.json({ text: data.choices?.[0]?.message?.content || 'No response' });
}