import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isRequestAuthorized } from "@/lib/auth";
import { callGeminiGenerate, DEFAULT_GEMINI_MODEL } from "@/lib/gemini";

export const maxDuration = 60;

const CoachRequestSchema = z.object({
  apiKey: z.string().optional(),
  model: z.string().optional(),
  scenarioId: z.string().default("free-talk"),
  explainLevel: z.enum(["always", "when-needed"]).default("always"),
  userMessage: z.string().min(1).max(2000),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "coach"]),
        text: z.string(),
      })
    )
    .max(24)
    .default([]),
});

const SCENARIO_PROMPTS: Record<string, string> = {
  "free-talk":
    "You are an approachable, supportive Senior Healthcare QA Tech Lead & Bilingual English Coach talking 1-on-1 with Bao (a Vietnamese Senior QA Engineer working on Playwright, Postman API, HL7/EDI 837/835/850/810, and OWASP/HIPAA security). Keep the English conversation natural, practical, and encouraging, asking 1 focused follow-up question per turn.",
  "standup-kan20":
    "Roleplay as an Agile Scrum Master running a Daily Stand-up (Jira KAN-20 / ENG-01). Listen to Bao's Yesterday/Today/Blocker update, ask sharp realistic Scrum follow-up questions about pass rate, flaky tests, staging blockers, or Friday sign-off risk, and coach him to keep answers crisp in 45–60s.",
  "triage-kan21":
    "Roleplay as a Backend Developer ('Works on my machine!') and PM ('Can we ship with a workaround?') during a Bug Triage meeting (Jira KAN-21 / ENG-02) over an EDI 837P NM109 truncation defect. Challenge Bao politely so he practices calm evidence-based pushback with Playwright traces, HAR logs, and business impact.",
  "api-edi-kan22":
    "Roleplay as a US Backend Engineer pair-debugging API & Healthcare logs with Bao (Jira KAN-22 / ENG-03). Discuss HTTP 401/403, 400/422, 500/503, HL7 MSA|AE unmasked SSN errors, EDI 810 HELD_PRICE_VARIANCE, and special symbols (pipe, tilde, asterisk, caret).",
  "security-kan24":
    "Roleplay as a non-technical Product Owner / PM in a Release Go/No-Go meeting (Jira KAN-24 / ENG-05). Ask Bao to explain IDOR, Stored XSS + missing HttpOnly, or Trivy/CodeQL High alerts in plain business impact & HIPAA terms while pushing gently to launch before the weekend.",
  "interview-kan27":
    "Roleplay as a US Hiring Manager / Upwork Enterprise Client interviewing Bao for a Senior Healthcare QA & Automation Engineer role (Jira KAN-27 / ENG-08). Ask 1 behavioral or technical question at a time (90s Pitch, playwright-demo architecture, Agentic AI 80/20 guardrails, STAR story on EDI/Security, flaky tests) and coach him to sound confident and senior.",
};

export interface CoachReplyPayload {
  englishReply: string;
  vietnameseExplain: string;
  correction: {
    original: string;
    better: string;
    tipVi: string;
  } | null;
  vocabHighlight: { term: string; ipa?: string; vi: string }[];
  suggestedReplies: string[];
  usedModel?: string;
}

export async function POST(req: NextRequest) {
  try {
    if (!isRequestAuthorized(req)) {
      return NextResponse.json(
        { error: "Phiên đã khóa. Vui lòng nhập mã PIN để trò chuyện cùng AI Gia sư." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = CoachRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Tin nhắn không hợp lệ hoặc quá dài." },
        { status: 400 }
      );
    }

    const { scenarioId, explainLevel, userMessage, history } = parsed.data;
    const apiKey = (parsed.data.apiKey || process.env.GEMINI_API_KEY || "").trim();
    const model = (parsed.data.model || DEFAULT_GEMINI_MODEL).trim();

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Chưa có GEMINI_API_KEY. Hãy nhập key trong tab Jira & Key hoặc cấu hình trên Vercel Environment Variables.",
        },
        { status: 400 }
      );
    }

    const scenarioInstruction =
      SCENARIO_PROMPTS[scenarioId] || SCENARIO_PROMPTS["free-talk"];

    const recentHistory = history
      .slice(-14)
      .map((m) => `${m.role === "user" ? "Bao" : "Coach"}: ${m.text}`)
      .join("\n");

    const prompt = `${scenarioInstruction}

BILINGUAL TEACHING RULES (CRITICAL):
1. You speak natural, concise workplace English in "englishReply" (2-4 spoken-friendly sentences, NO markdown bullets or asterisks so Text-to-Speech reads it smoothly aloud!).
2. You understand BOTH English and Vietnamese (and mixed Eng-Viet).
   - If Bao writes/speaks in Vietnamese, asks "tôi không hiểu / giải thích / nghĩa là gì / nói cách khác", or seems confused: give a warm, super clear, practical Vietnamese explanation in "vietnameseExplain" (breaking down grammar, idioms, pronunciation, or IT context), AND in "englishReply" give a simple, encouraging English phrase or gentle follow-up so he can keep speaking English right away!
   - If Bao speaks/writes in English: respond naturally in character in "englishReply", and in "vietnameseExplain" provide ${
     explainLevel === "always"
       ? "a concise Vietnamese translation & nuance note of your English reply so Bao catches 100% of the meaning."
       : "a short Vietnamese note ONLY if there's an idiom/nuance worth explaining, otherwise a brief 1-line Vietnamese summary."
   }
3. If Bao made ANY grammar mistake, awkward phrasing, or Vinglish error in his English message (e.g. "already finish", "check help me", "test again", wrong tense, impolite tone), fill "correction" with the exact phrase, the natural Senior IT English version, and a short Vietnamese tip. If he asked in Vietnamese or his English was already natural and accurate, set "correction": null.
4. Include 1-3 useful IT/workplace vocabulary terms from your reply in "vocabHighlight" (with Vietnamese meaning).
5. Provide 2-3 short, practical "suggestedReplies" Bao can tap or read aloud next (include 2 natural English replies + optionally 1 Vietnamese help prompt if helpful).

Conversation history:
${recentHistory || "(Start of conversation)"}

Bao's latest message:
${userMessage}

Return ONLY valid JSON matching this exact schema:
{
  "englishReply": "string (natural spoken English, 2-4 sentences, plain text for TTS)",
  "vietnameseExplain": "string (clear Vietnamese explanation/translation)",
  "correction": {
    "original": "string",
    "better": "string",
    "tipVi": "string"
  } | null,
  "vocabHighlight": [
    { "term": "string", "ipa": "string", "vi": "string" }
  ],
  "suggestedReplies": ["string", "string"]
}`;

    const aiCall = await callGeminiGenerate({
      apiKey,
      model,
      body: {
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.55,
          maxOutputTokens: 900,
        },
      },
    });

    if (!aiCall.ok) {
      return NextResponse.json(
        {
          error: `Gemini trả lỗi HTTP ${aiCall.status}: ${(aiCall.errorText || "").slice(0, 180)}`,
        },
        { status: 502 }
      );
    }

    const data = aiCall.data as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    let parsedReply: Partial<CoachReplyPayload>;
    try {
      parsedReply = JSON.parse(rawText) as Partial<CoachReplyPayload>;
    } catch {
      parsedReply = {
        englishReply: rawText.trim() || "Could you say that again? I'm ready to practice with you.",
        vietnameseExplain: "Mình đang sẵn sàng luyện tập cùng bạn — hãy nói hoặc gõ câu tiếp theo nhé!",
        correction: null,
        vocabHighlight: [],
        suggestedReplies: [],
      };
    }

    const reply: CoachReplyPayload = {
      englishReply: String(
        parsedReply.englishReply ||
          "Let's keep going! Tell me what you're working on today."
      ),
      vietnameseExplain: String(parsedReply.vietnameseExplain || ""),
      correction:
        parsedReply.correction &&
        parsedReply.correction.original &&
        parsedReply.correction.better
          ? {
              original: String(parsedReply.correction.original),
              better: String(parsedReply.correction.better),
              tipVi: String(parsedReply.correction.tipVi || ""),
            }
          : null,
      vocabHighlight: Array.isArray(parsedReply.vocabHighlight)
        ? parsedReply.vocabHighlight
            .filter((v) => v && v.term && v.vi)
            .slice(0, 3)
            .map((v) => ({
              term: String(v.term),
              ipa: v.ipa ? String(v.ipa) : undefined,
              vi: String(v.vi),
            }))
        : [],
      suggestedReplies: Array.isArray(parsedReply.suggestedReplies)
        ? parsedReply.suggestedReplies.map(String).slice(0, 3)
        : [],
      usedModel: aiCall.usedModel,
    };

    return NextResponse.json({ ok: true, reply });
  } catch {
    return NextResponse.json(
      { error: "Đã xảy ra lỗi khi trò chuyện với AI Gia sư. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
