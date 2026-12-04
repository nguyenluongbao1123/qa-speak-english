import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isRequestAuthorized } from "@/lib/auth";
import { callGeminiGenerate, DEFAULT_GEMINI_MODEL } from "@/lib/gemini";

export const maxDuration = 30;

const RoleplayRequestSchema = z.object({
  apiKey: z.string().optional(),
  model: z.string().optional(),
  persona: z.string(),
  nextSpeaker: z.string(),
  nextGoalHint: z.string(),
  history: z.array(
    z.object({
      speaker: z.string(),
      text: z.string(),
    })
  ),
});

export async function POST(req: NextRequest) {
  try {
    if (!isRequestAuthorized(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = RoleplayRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const apiKey = (parsed.data.apiKey || process.env.GEMINI_API_KEY || "").trim();
    if (!apiKey) {
      return NextResponse.json({ reply: null });
    }

    const model = (parsed.data.model || DEFAULT_GEMINI_MODEL).trim();
    const transcript = parsed.data.history
      .map((h) => `${h.speaker}: ${h.text}`)
      .join("\n");

    const prompt = `You are roleplaying in an English IT/Healthcare QA workplace meeting.
Persona context: ${parsed.data.persona}
You must now reply as: ${parsed.data.nextSpeaker}
Next scenario beat to steer toward: ${parsed.data.nextGoalHint}

Conversation so far:
${transcript}

Respond naturally in 2-3 concise English sentences reacting directly to what the QA engineer (Bao) just said, while keeping the meeting realistic and challenging. Return ONLY plain text (no speaker prefix, no markdown).`;

    const aiCall = await callGeminiGenerate({
      apiKey,
      model,
      body: {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.65, maxOutputTokens: 160 },
      },
    });

    if (!aiCall.ok) {
      return NextResponse.json({ reply: null });
    }

    const data = aiCall.data as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
    return NextResponse.json({ reply });
  } catch {
    return NextResponse.json({ reply: null });
  }
}
