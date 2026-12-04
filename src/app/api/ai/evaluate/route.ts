import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getModuleById } from "@/data";
import { isRequestAuthorized } from "@/lib/auth";
import { callGeminiGenerate, DEFAULT_GEMINI_MODEL, listAvailableGeminiModels } from "@/lib/gemini";
import { evaluateOffline, TestSubmissionPayload } from "@/lib/offline-grader";
import { PartGrade, TestAttemptResult } from "@/types/curriculum";

export const maxDuration = 60;

const EvaluateRequestSchema = z.object({
  testConnection: z.boolean().optional(),
  moduleId: z.string().optional(),
  apiKey: z.string().optional(),
  model: z.string().optional(),
  payload: z
    .object({
      translations: z.record(z.string(), z.string()),
      writings: z.record(z.string(), z.string()),
      roleplayReplies: z.record(z.string(), z.array(z.string())),
      mcqAnswers: z.record(z.string(), z.number()),
    })
    .optional(),
});

function buildGeminiPrompt(
  moduleId: string,
  payload: TestSubmissionPayload
): { prompt: string; mcqPartGrade?: PartGrade } | null {
  const mod = getModuleById(moduleId);
  if (!mod) return null;

  // Grade any MCQ part deterministically so AI never miscounts exact MCQ answers
  let mcqPartGrade: PartGrade | undefined;
  const sectionsText: string[] = [];

  for (const part of mod.testParts) {
    if (part.type === "mcq" && part.mcqQuestions) {
      let correct = 0;
      const wrongList: string[] = [];
      for (const q of part.mcqQuestions) {
        if (payload.mcqAnswers[q.id] === q.correctIndex) {
          correct++;
        } else {
          wrongList.push(`Missed: ${q.question} -> Correct: ${q.options[q.correctIndex]}`);
        }
      }
      const score = Math.round((correct / part.mcqQuestions.length) * part.maxScore);
      mcqPartGrade = {
        partId: part.id,
        title: part.title,
        score,
        maxScore: part.maxScore,
        feedback: `Đúng ${correct}/${part.mcqQuestions.length} câu trắc nghiệm.`,
        strengths: correct > 0 ? [`Đúng ${correct}/${part.mcqQuestions.length} câu thuật ngữ kỹ thuật.`] : [],
        improvements: wrongList,
      };
      sectionsText.push(
        `### Part ${part.id}: ${part.title} (maxScore=${part.maxScore})\n[ALREADY GRADED EXACTLY: score=${score}/${part.maxScore}. Keep this exact score for partId="${part.id}".]`
      );
    } else if (part.type === "translation" && part.translations) {
      const rows = part.translations
        .map(
          (t, i) =>
            `${i + 1}. Prompt (VI): ${t.vi}\n   Candidate Answer: ${payload.translations[t.id] || "(EMPTY)"}\n   Reference: ${t.reference}`
        )
        .join("\n");
      sectionsText.push(
        `### Part ${part.id}: ${part.title} (maxScore=${part.maxScore})\nRubric: ${part.rubricFocus.join("; ")}\n${rows}`
      );
    } else if (part.type === "roleplay" && part.roleplayTurns) {
      const replies = payload.roleplayReplies[part.id] || [];
      const rows = part.roleplayTurns
        .map(
          (t, i) =>
            `Turn ${i + 1} — ${t.speaker}: "${t.message}"\nCandidate Reply: ${replies[i] || "(EMPTY)"}\nIdeal Direction: ${t.sampleReply}`
        )
        .join("\n\n");
      sectionsText.push(
        `### Part ${part.id}: ${part.title} (maxScore=${part.maxScore})\nRubric: ${part.rubricFocus.join("; ")}\n${rows}`
      );
    } else {
      const rows = (part.writingPrompts || [])
        .map(
          (wp) =>
            `- ${wp.label}${wp.maxWords ? ` (STRICT MAX ${wp.maxWords} words)` : ""}\n  Prompt: ${wp.prompt}\n  Candidate Answer: ${payload.writings[wp.id] || "(EMPTY)"}\n  Reference: ${wp.sampleAnswer}`
        )
        .join("\n\n");
      sectionsText.push(
        `### Part ${part.id}: ${part.title} (maxScore=${part.maxScore})\n${part.scenarioContext ? `Scenario: ${part.scenarioContext}\n` : ""}Rubric: ${part.rubricFocus.join("; ")}\n${rows}`
      );
    }
  }

  const expectedPartsDesc =
    mod.id === "ENG-08" && mod.capstoneCriteria
      ? `Return EXACTLY 4 part entries in "parts" matching the 4 capstone criteria:\n${mod.capstoneCriteria
          .map((c) => `- partId="${c.id}", title="${c.label}", maxScore=${c.maxScore} (${c.description})`)
          .join("\n")}`
      : `Return EXACTLY ${mod.testParts.length} part entries in "parts" with these exact partId and maxScore values:\n${mod.testParts
          .map((p) => `- partId="${p.id}", title="${p.title}", maxScore=${p.maxScore}`)
          .join("\n")}`;

  const prompt = `You are a strict, encouraging Senior Healthcare QA Engineering Manager & Workplace English Examiner evaluating a Vietnamese Senior QA Engineer's Pass Gate test (Pass threshold: >= 80/100 to move Jira ticket ${mod.jiraKey} to Done).

Module: ${mod.id} (${mod.jiraKey}) — ${mod.title}
Pass Condition: ${mod.passCondition}

Grading Rules:
1. Be fair, realistic, and rigorous: blank/very short/Vietnamese answers get 0 or very low points. Good natural IT English covering the technical points earns 80-95+.
2. Catch ANY Vinglish phrases (literal Vietnamese-to-English translations, tense errors, impolite imperatives in PR reviews, wrong HTTP/EDI terminology).
3. Respect strict constraints (e.g., if ENG-07 email exceeds 150 words, deduct points; if ENG-04 misses blocking:/suggestion:/nit: labels, deduct points; if ENG-06 has < 5 questions, deduct points).
4. Write feedback, strengths, improvements, and summaryFeedback in clear, concise Vietnamese, while keeping nativeSuggestion and better expressions in natural Senior Workplace English.
5. ${expectedPartsDesc}

Candidate Submission:
${sectionsText.join("\n\n")}

Return ONLY valid JSON matching this exact schema:
{
  "summaryFeedback": "string (Vietnamese, 2-3 sentences)",
  "vinglishCaught": [
    { "original": "string", "better": "string", "reason": "string (Vietnamese)" }
  ],
  "parts": [
    {
      "partId": "string",
      "title": "string",
      "score": number,
      "maxScore": number,
      "feedback": "string (Vietnamese)",
      "strengths": ["string (Vietnamese)"],
      "improvements": ["string (Vietnamese)"],
      "nativeSuggestion": "string (Band 95+ natural English rewrite)"
    }
  ]
}`;

  return { prompt, mcqPartGrade };
}

export async function POST(req: NextRequest) {
  try {
    if (!isRequestAuthorized(req)) {
      return NextResponse.json(
        { ok: false, error: "Phiên đăng nhập đã khóa. Vui lòng nhập mã PIN để tiếp tục." },
        { status: 401 }
      );
    }

    const body = await req.json();
    const parsed = EvaluateRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const { testConnection, moduleId, model, payload } = parsed.data;
    const apiKey = (parsed.data.apiKey || process.env.GEMINI_API_KEY || "").trim();
    const selectedModel = (model || DEFAULT_GEMINI_MODEL).trim();

    if (testConnection) {
      if (!apiKey) {
        return NextResponse.json(
          { ok: false, error: "Chưa nhập Gemini API Key." },
          { status: 400 }
        );
      }
      const ping = await callGeminiGenerate({
        apiKey,
        model: selectedModel,
        body: {
          contents: [{ parts: [{ text: 'Reply with JSON: {"ok":true}' }] }],
          generationConfig: { responseMimeType: "application/json", maxOutputTokens: 32 },
        },
      });
      const availableModels =
        ping.availableModels || (await listAvailableGeminiModels(apiKey));
      if (!ping.ok) {
        return NextResponse.json(
          {
            ok: false,
            error: `Gemini trả lỗi HTTP ${ping.status}: ${(ping.errorText || "").slice(0, 220)}`,
            availableModels,
          },
          { status: 200 }
        );
      }
      return NextResponse.json({
        ok: true,
        model: ping.usedModel,
        availableModels,
      });
    }

    if (!moduleId || !payload) {
      return NextResponse.json(
        { error: "Missing moduleId or submission payload." },
        { status: 400 }
      );
    }

    const mod = getModuleById(moduleId);
    if (!mod) {
      return NextResponse.json({ error: "Module not found." }, { status: 404 });
    }

    // If no API key, run offline rubric engine immediately
    if (!apiKey) {
      const offline = evaluateOffline(mod, payload);
      return NextResponse.json({ result: offline });
    }

    const built = buildGeminiPrompt(moduleId, payload);
    if (!built) {
      return NextResponse.json({ error: "Could not build grading prompt." }, { status: 500 });
    }

    const aiCall = await callGeminiGenerate({
      apiKey,
      model: selectedModel,
      body: {
        contents: [{ parts: [{ text: built.prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      },
    });

    if (!aiCall.ok) {
      const fallback = evaluateOffline(mod, payload);
      return NextResponse.json({
        result: fallback,
        warning: `Gemini API lỗi HTTP ${aiCall.status} — đã tự động chấm bằng Offline Rubric Engine.`,
      });
    }

    const data = aiCall.data as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText: string =
      data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

    const aiParsed = JSON.parse(rawText) as {
      summaryFeedback?: string;
      vinglishCaught?: { original: string; better: string; reason: string }[];
      parts?: PartGrade[];
    };

    if (!Array.isArray(aiParsed.parts) || aiParsed.parts.length === 0) {
      const fallback = evaluateOffline(mod, payload);
      return NextResponse.json({
        result: fallback,
        warning: "Phản hồi AI thiếu dữ liệu chấm điểm — đã dùng Offline Rubric Engine.",
      });
    }

    const normalizedParts: PartGrade[] = aiParsed.parts.map((p) => {
      if (built.mcqPartGrade && p.partId === built.mcqPartGrade.partId) {
        return built.mcqPartGrade;
      }
      const clampedScore = Math.max(
        0,
        Math.min(Number(p.maxScore) || 0, Math.round(Number(p.score) || 0))
      );
      return {
        partId: String(p.partId),
        title: String(p.title),
        score: clampedScore,
        maxScore: Number(p.maxScore) || 0,
        feedback: String(p.feedback || ""),
        strengths: Array.isArray(p.strengths) ? p.strengths.map(String) : [],
        improvements: Array.isArray(p.improvements) ? p.improvements.map(String) : [],
        nativeSuggestion: p.nativeSuggestion ? String(p.nativeSuggestion) : undefined,
      };
    });

    const totalScore = Math.min(
      100,
      normalizedParts.reduce((acc, p) => acc + p.score, 0)
    );

    const result: TestAttemptResult = {
      id: `att-${Date.now()}`,
      moduleId: mod.id,
      jiraKey: mod.jiraKey,
      timestamp: new Date().toISOString(),
      totalScore,
      passed: totalScore >= 80,
      graderMode: "ai-gemini",
      summaryFeedback:
        aiParsed.summaryFeedback ||
        (totalScore >= 80
          ? `Xuất sắc! Đạt ${totalScore}/100 — Pass Gate ${mod.jiraKey}.`
          : `Đạt ${totalScore}/100 — cần ≥ 80/100 để kéo Done ${mod.jiraKey}.`),
      vinglishCaught: Array.isArray(aiParsed.vinglishCaught)
        ? aiParsed.vinglishCaught
        : [],
      parts: normalizedParts,
    };

    return NextResponse.json({ result });
  } catch {
    return NextResponse.json(
      { error: "Đã xảy ra lỗi khi chấm điểm. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
