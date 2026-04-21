import { NextResponse } from "next/server";

type Payload = {
  tutorName?: string;
  userText?: string;
  systemPrompt?: string;
};

export async function POST(request: Request) {
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "OPENROUTER_API_KEY is not configured." }, { status: 400 });
    }

    const payload = (await request.json()) as Payload;
    const userText = payload.userText?.trim();
    if (!userText) {
      return NextResponse.json({ error: "userText is required." }, { status: 400 });
    }

    const model = process.env.OPENROUTER_FREE_MODEL ?? "meta-llama/llama-3.1-8b-instruct:free";

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          {
            role: "system",
            content:
              payload.systemPrompt ??
              `You are ${payload.tutorName ?? "an English tutor"}. Reply in short spoken English, supportive and practical.`
          },
          { role: "user", content: userText }
        ],
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json({ error: errorText }, { status: 502 });
    }

    const json = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const text = json.choices?.[0]?.message?.content?.trim();
    if (!text) {
      return NextResponse.json({ error: "No text returned by free model." }, { status: 502 });
    }

    return NextResponse.json({ text });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown free LLM error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
