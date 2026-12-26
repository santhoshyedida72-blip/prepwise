
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import { getAdmin } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const {
      type,
      role,
      level,
      techstack,
      amount,
      userid,
    } = await request.json();

    if (!role || !level || !techstack || !amount || !userid) {
      return Response.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const { text: questions } = await generateText({
      model: google("gemini-2.0-flash-001"),
      prompt: `Prepare ${amount} interview questions.

Role: ${role}
Experience level: ${level}
Tech stack: ${techstack}
Interview type: ${type}

Return ONLY a valid JSON array of questions.
Example:
["Question 1", "Question 2", "Question 3"]

Do not include markdown or additional text.`,
    });

    const interview = {
      role,
      type,
      level,
      techstack: techstack.split(",").map((item: string) => item.trim()),
      questions: JSON.parse(questions),
      userId: userid,
      finalized: true,
      coverImage: getRandomInterviewCover(),
      createdAt: new Date().toISOString(),
    };

    const { db } = getAdmin();

    await db.collection("interviews").add(interview);

    return Response.json(
      { success: true },
      { status: 200 }
    );

  } catch (error) {
    console.error("Interview generation error:", error);

    return Response.json(
      {
        success: false,
        error: error instanceof Error
          ? error.message
          : "Something went wrong",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return Response.json({
    success: true,
    data: "Thank you!",
  });
}
