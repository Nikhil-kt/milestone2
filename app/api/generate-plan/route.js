import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { subjects, weakAreas } = await req.json();

    const prompt = `
Create a personalized study plan.

Subjects:
${subjects.join(", ")}

Weak areas:
${JSON.stringify(weakAreas, null, 2)}

Generate a clear daily study plan.
`;

    const response = await fetch(
      "https://models.inference.ai.azure.com/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.GITHUB_TOKEN}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: "You are an AI study planner." },
            { role: "user", content: prompt },
          ],
          temperature: 0.7,
          max_tokens: 800,
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      console.error("GitHub Models error:", err);
      return NextResponse.json(
        { error: "AI generation failed" },
        { status: 500 }
      );
    }

    const data = await response.json();

    return NextResponse.json({
      plan: data.choices[0].message.content,
    });
  } catch (error) {
    console.error("Server error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
