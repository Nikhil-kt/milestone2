import { NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req) {
  try {
    const { subjects, weakAreas } = await req.json();

    if (!subjects || !weakAreas) {
      return NextResponse.json(
        { error: "Missing input data" },
        { status: 400 }
      );
    }

    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });

    const prompt = `
You are an AI study planner.

Subjects:
${subjects.join(", ")}

Weak areas:
${JSON.stringify(weakAreas, null, 2)}

Create a weekly study plan with daily tasks.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });

    return NextResponse.json({
      plan: completion.choices[0].message.content,
    });
  } catch (error) {
    console.error("AI ERROR:", error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
