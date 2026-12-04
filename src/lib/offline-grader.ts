import {
  LearningModule,
  PartGrade,
  TestAttemptResult,
  TestPart,
} from "@/types/curriculum";

export interface TestSubmissionPayload {
  translations: Record<string, string>; // key: TranslationPrompt.id
  writings: Record<string, string>; // key: WritingSubPrompt.id
  roleplayReplies: Record<string, string[]>; // key: TestPart.id -> array per turn
  mcqAnswers: Record<string, number>; // key: McqQuestion.id -> option index
}

interface VinglishRule {
  pattern: RegExp;
  label: string;
  better: string;
  reason: string;
}

const GLOBAL_VINGLISH_RULES: VinglishRule[] = [
  {
    pattern: /\bcheck help me\b/i,
    label: "check help me",
    better: "could you please take a look at...",
    reason: "Dịch thô 'kiểm tra giúp tôi' — sai ngữ pháp tiếng Anh.",
  },
  {
    pattern: /\balready (finish|done|test|retest|sent|fix)\b/i,
    label: "already finish / already retest",
    better: "completed / verified / fixed",
    reason: "Dùng Past Simple hoặc Present Perfect (I've verified) thay vì 'already + V nguyên mẫu'.",
  },
  {
    pattern: /\btest again\b/i,
    label: "test again",
    better: "retest / verify the fix",
    reason: "Trong QA chuyên nghiệp dùng động từ 'retest' hoặc 'verify the fix'.",
  },
  {
    pattern: /\bserver die\b/i,
    label: "server die",
    better: "the staging environment is down / returning 503s",
    reason: "Không dùng 'die' cho server; dùng 'is down' hoặc 'unavailable'.",
  },
  {
    pattern: /\bit ok now\b|\bis ok now\b/i,
    label: "it ok now",
    better: "everything looks good now / verified as resolved",
    reason: "Thiếu động từ to-be và giọng quá suồng sã cho báo cáo QA.",
  },
  {
    pattern: /\bin today afternoon\b|\bin this afternoon\b/i,
    label: "in today afternoon",
    better: "this afternoon / by EOD today",
    reason: "Không dùng giới từ 'in' trước 'this afternoon'.",
  },
  {
    pattern: /\bdifferent with\b/i,
    label: "different with",
    better: "different from / variance between",
    reason: "Giới từ chuẩn là 'different from', hoặc trong EDI dùng 'variance'.",
  },
  {
    pattern: /\bwant to notice you\b/i,
    label: "want to notice you",
    better: "Heads-up: / Just wanted to let you know...",
    reason: "'notice' là nhận thấy, không phải thông báo ('notify' hoặc 'heads-up').",
  },
  {
    pattern: /\bi hope this email finds you well\b/i,
    label: "I hope this email finds you well",
    better: "TL;DR: [Status right away]",
    reason: "Mở đầu dài dòng đi ngược chuẩn BLUF (Bottom-Line Up Front).",
  },
  {
    pattern: /\bconfirm me\b/i,
    label: "confirm me",
    better: "please confirm / let me know",
    reason: "'confirm' không đi trực tiếp với tân ngữ người ('confirm me').",
  },
  {
    pattern: /\byour code (has|have) bug\b/i,
    label: "your code has bug",
    better: "I noticed an issue when...",
    reason: "Tránh đổ lỗi cá nhân ('your code'); mô tả hành vi hệ thống khách quan.",
  },
];

const SYNONYM_MAP: Record<string, string[]> = {
  yesterday: ["yesterday", "last day", "previously"],
  smoke: ["smoke"],
  staging: ["staging", "stage env", "stage"],
  "95%": ["95%", "95 percent"],
  "pass rate": ["pass rate", "passed", "passing rate"],
  logged: ["logged", "filed", "created", "opened", "reported"],
  medium: ["medium", "moderate"],
  today: ["today", "this morning", "next"],
  retest: ["retest", "re-test", "verify", "re-verify", "validate"],
  fix: ["fix", "patch", "resolution"],
  payment: ["payment", "checkout", "billing"],
  investigate: ["investigate", "debug", "look into", "triage", "analyze"],
  flaky: ["flaky", "intermittent", "unstable"],
  ci: ["ci", "pipeline", "github actions", "jenkins"],
  "on track": ["on track", "on schedule"],
  "sign-off": ["sign-off", "sign off", "signoff", "approval", "green light"],
  release: ["release", "launch", "deployment", "deploy", "production"],
  e2e: ["e2e", "end-to-end", "end to end"],
  "at risk": ["at risk", "risk", "jeopardy", "delayed"],
  api: ["api", "endpoint", "service"],
  "850": ["850", "po"],
  "810": ["810", "invoice"],
  xss: ["xss", "cross-site"],
  idor: ["idor", "cross-tenant", "broken access"],
  block: ["block", "blocked", "blocker", "paused", "waiting"],
  "tenant b": ["tenant b", "second tenant", "other tenant"],
  summary: ["summary", "title", "subject"],
  steps: ["steps", "reproduce", "repro", "1."],
  expected: ["expected", "should", "behavior"],
  actual: ["actual", "instead", "currently"],
  impact: ["impact", "severity", "blocker", "business", "clearinghouse", "billing"],
  nm109: ["nm109", "nm1", "subscriber id"],
  "837": ["837", "837p", "claim"],
  truncat: ["truncat", "cut off", "shortened", "10 char"],
  reproduc: ["reproduc", "consistently", "repro"],
  trace: ["trace", "screenshot", "video", "log"],
  har: ["har", "network", "payload", "request"],
  huddle: ["huddle", "call", "sync", "walk through", "pair", "5-minute", "5 minute"],
  config: ["config", "environment", "column", "database", "db", "schema"],
  workaround: ["workaround", "temporary", "manual", "shorten"],
  claim: ["claim", "billing", "payer", "clearinghouse"],
  reject: ["reject", "fail", "denied", "bounce"],
  corrupt: ["corrupt", "data integrity", "wrong id", "invalid"],
  "edge case": ["edge case", "boundary", "length", "10", "15", "20"],
  eta: ["eta", "hour", "minute", "pm", "today", "eod"],
  "401": ["401", "unauthorized"],
  "403": ["403", "forbidden"],
  auth: ["authenticat", "login", "logged in", "token", "jwt", "credential"],
  permission: ["permission", "authoriz", "role", "rbac", "access", "privilege"],
  "400": ["400", "bad request"],
  "422": ["422", "unprocessable"],
  syntax: ["syntax", "malformed", "json", "schema", "format", "missing field"],
  business: ["business", "semantic", "logic", "rule", "clm02", "sv1", "prior auth"],
  "500": ["500", "internal server"],
  "503": ["503", "service unavailable"],
  server: ["server", "exception", "crash", "bug", "unhandled"],
  unavailable: ["unavailable", "overload", "maintenance", "down", "gateway", "retry"],
  msa: ["msa", "ack", "acknowledg"],
  ae: ["ae", "application error"],
  hipaa: ["hipaa", "phi", "compliance", "privacy"],
  ssn: ["ssn", "social security"],
  unmasked: ["unmasked", "exposed", "plaintext", "raw", "sanitiz", "mask"],
  variance: ["variance", "mismatch", "exceed", "higher", "difference", "15.42"],
  hold: ["hold", "held", "paused", "blocked", "review"],
  "120": ["120"],
  "138.50": ["138.50", "138.5", "15.42"],
  "blocking:": ["blocking:", "blocking"],
  waitfortimeout: ["waitfortimeout", "hard wait", "sleep", "sharedorderid", "shared state"],
  flak: ["flak", "race condition", "parallel", "deterministic"],
  assertion: ["assertion", "expect(", "tobevisible", "web-first", "isolated", "fixture"],
  "suggestion:": ["suggestion:", "suggestion"],
  pom: ["pom", "page object", "page.ts", "encapsulat"],
  xpath: ["xpath", "raw selector", "brittle", "getbyrole", "getbytestid"],
  locator: ["locator", "selector", "getbyrole", "getbytestid"],
  "nit:": ["nit:", "nit"],
  readability: ["readability", "rename", "descriptive", "clear", "orderstatus", "tohavetext"],
  storagestate: ["storagestate", "storage state", "cookies", "session", "auth"],
  "test.extend": ["test.extend", "custom fixture", "fixture"],
  fixture: ["fixture", "inject", "teardown", "setup"],
  login: ["login", "log in", "authenticate", "once"],
  isolat: ["isolat", "parallel", "independent", "clean"],
  maintain: ["maintain", "reusab", "boilerplate", "clean", "scalable", "faster"],
  tenant: ["tenant", "clinic", "other customer", "another user", "cross-tenant"],
  patient: ["patient", "record", "data", "private", "phi"],
  id: ["id", "url", "number", "parameter", "change"],
  script: ["script", "javascript", "malicious", "inject", "xss"],
  httponly: ["httponly", "http-only", "http only"],
  cookie: ["cookie", "token", "document.cookie"],
  session: ["session", "hijack", "takeover", "take over", "impersonat", "steal"],
  "no-go": ["no-go", "no go", "hold the release", "do not release", "delay"],
  high: ["high", "critical", "severe", "trivy", "codeql"],
  "release gate": ["release gate", "gate", "policy", "standard", "threshold"],
  patch: ["patch", "fix", "remediat", "upgrade"],
  mitigat: ["mitigat", "risk", "blast radius", "breach", "compromis"],
  "feature flag": ["feature flag", "disable", "roll back", "hotfix", "hours", "today"],
  remediat: ["remediat", "patch", "fix", "upgrade"],
  audit: ["audit", "compliance", "hipaa", "breach", "client"],
  zero: ["zero", "0 ", "no high", "clean"],
  trivy: ["trivy", "sca", "dependency"],
  codeql: ["codeql", "sast", "scan"],
  "re-verif": ["re-verif", "reverify", "retest", "verify", "re-scan"],
  regression: ["regression", "smoke", "suite", "e2e"],
  go: ["go", "green light", "sign-off", "approve"],
  logic: ["logic", "cancel", "reschedule", "policy", "fee", "window", "slot", "booking"],
  edge: ["edge", "simultaneous", "concurrent", "race", "timezone", "double", "conflict"],
  ai: ["ai", "llm", "prompt", "hallucinat", "medical", "diagnosis", "guardrail", "out-of-scope"],
  timeout: ["timeout", "time out", "latency", "sla", "p95", "slow", "response time", "seconds"],
  fallback: ["fallback", "fall back", "graceful", "manual form", "human"],
  "same page": ["same page", "confirm", "clarify", "just to"],
  pdf: ["pdf", "export"],
  "in scope": ["in scope", "out of scope", "next sprint"],
  sprint: ["sprint", "release", "iteration"],
  service: ["service", "downstream", "external", "api", "unreachable"],
  backward: ["backward", "legacy", "existing", "older"],
  compatib: ["compatib", "breaking", "support"],
  existing: ["existing", "current", "legacy"],
  hl7: ["hl7", "v2"],
  "tl;dr": ["tl;dr", "tldr", "green light", "approved", "sign-off", "status:"],
  "42": ["42"],
  playwright: ["playwright", "e2e"],
  "31": ["31"],
  postman: ["postman", "api"],
  "0": ["0 ", "zero"],
  ui: ["ui", "minor", "non-blocking", "cosmetic", "low"],
  "take a look": ["take a look", "look into", "check out", "help investigate"],
  "heads-up": ["heads-up", "heads up", "fyi", "just a quick note"],
  "load test": ["load test", "performance test"],
  "3 pm": ["3 pm", "3pm", "15:00"],
  latency: ["latency", "slowness", "delay", "performance"],
  verified: ["verified", "retested", "confirmed", "tested"],
  done: ["done", "closing", "close"],
  share: ["share", "send", "follow up"],
  "test plan": ["test plan"],
  "this afternoon": ["this afternoon", "by eod", "today"],
  healthcare: ["healthcare", "medical", "clinical", "hipaa", "hl7"],
  edi: ["edi", "837", "835", "850", "810", "3-way"],
  security: ["security", "devsecops", "trivy", "codeql", "owasp", "idor"],
  "80/20": ["80/20", "deterministic", "yaml", "baseline", "healer"],
  guardrail: ["guardrail", "healer", "baseline", "ai", "agentic"],
  situation: ["situation", "before", "context", "when", "release"],
  action: ["action", "built", "wrote", "integrated", "created", "implemented"],
  result: ["result", "prevented", "reduced", "zero", "80%", "impact", "saved"],
  "?": ["?"],
  team: ["team", "engineering", "qa", "culture", "workflow"],
  quality: ["quality", "bottleneck", "priority", "90 days", "challenge", "testing"],
  local: ["local", "mock", "seed", "draft"],
};

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

function hasVietnameseDiacritics(text: string): boolean {
  return /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i.test(
    text
  );
}

function matchConcept(textLower: string, concept: string): boolean {
  const syns = SYNONYM_MAP[concept.toLowerCase()] || [concept.toLowerCase()];
  return syns.some((s) => textLower.includes(s));
}

function detectVinglish(text: string): { original: string; better: string; reason: string }[] {
  const found: { original: string; better: string; reason: string }[] = [];
  for (const rule of GLOBAL_VINGLISH_RULES) {
    if (rule.pattern.test(text)) {
      found.push({ original: rule.label, better: rule.better, reason: rule.reason });
    }
  }
  return found;
}

function gradeWritingText(
  text: string,
  minWords: number,
  requiredConcepts: string[],
  maxWords?: number
): { ratio: number; matched: string[]; missing: string[]; notes: string[] } {
  const words = countWords(text);
  const notes: string[] = [];
  if (words === 0) {
    return { ratio: 0, matched: [], missing: requiredConcepts, notes: ["Chưa nhập câu trả lời."] };
  }
  if (hasVietnameseDiacritics(text)) {
    notes.push("Phát hiện tiếng Việt có dấu — bài thi yêu cầu viết/nói hoàn toàn bằng tiếng Anh.");
  }

  const lower = text.toLowerCase();
  const matched = requiredConcepts.filter((c) => matchConcept(lower, c));
  const missing = requiredConcepts.filter((c) => !matchConcept(lower, c));

  const conceptRatio =
    requiredConcepts.length > 0 ? matched.length / requiredConcepts.length : 1;
  const lengthRatio = Math.min(1, words / Math.max(1, minWords));

  let ratio = conceptRatio * 0.68 + lengthRatio * 0.32;

  if (words < Math.max(6, Math.floor(minWords * 0.35))) {
    ratio *= 0.55;
    notes.push(`Câu trả lời hơi ngắn (${words} từ, khuyến nghị ≥ ${minWords} từ).`);
  }

  if (maxWords && words > maxWords) {
    const overPct = (words - maxWords) / maxWords;
    const penalty = Math.min(0.28, overPct * 0.5 + 0.08);
    ratio = Math.max(0, ratio - penalty);
    notes.push(`Vượt giới hạn độ dài (${words}/${maxWords} từ) — cần súc tích hơn chuẩn BLUF.`);
  }

  if (hasVietnameseDiacritics(text)) {
    ratio *= 0.5;
  }

  // Slight natural workplace phrasing bonus if polite/structured connectors are used
  const hasGoodConnectors =
    /\b(because|however|therefore|meanwhile|as a result|so that|could we|let's|recommend|happy to|from a)\b/i.test(
      text
    );
  if (hasGoodConnectors && ratio > 0.45) {
    ratio = Math.min(1, ratio + 0.06);
  }

  return { ratio: Math.max(0, Math.min(1, ratio)), matched, missing, notes };
}

function gradePartOffline(
  part: TestPart,
  payload: TestSubmissionPayload
): { grade: PartGrade; vinglish: { original: string; better: string; reason: string }[] } {
  const vinglish: { original: string; better: string; reason: string }[] = [];

  if (part.type === "mcq" && part.mcqQuestions) {
    let correct = 0;
    const improvements: string[] = [];
    for (const q of part.mcqQuestions) {
      const chosen = payload.mcqAnswers[q.id];
      if (chosen === q.correctIndex) {
        correct++;
      } else {
        improvements.push(`Sai câu: "${q.question.slice(0, 62)}..." → Đáp án đúng: "${q.options[q.correctIndex]}" (${q.explanation})`);
      }
    }
    const score = Math.round((correct / part.mcqQuestions.length) * part.maxScore);
    return {
      grade: {
        partId: part.id,
        title: part.title,
        score,
        maxScore: part.maxScore,
        feedback: `Đúng ${correct}/${part.mcqQuestions.length} câu trắc nghiệm thuật ngữ kỹ thuật.`,
        strengths: correct > 0 ? [`Nắm vững ${correct}/${part.mcqQuestions.length} thuật ngữ API/HL7/EDI.`] : [],
        improvements,
      },
      vinglish,
    };
  }

  if (part.type === "translation" && part.translations) {
    let sumRatio = 0;
    const strengths: string[] = [];
    const improvements: string[] = [];
    const refLines: string[] = [];

    for (let idx = 0; idx < part.translations.length; idx++) {
      const item = part.translations[idx];
      const ans = payload.translations[item.id] || "";
      const vHits = detectVinglish(ans);
      if (item.vinglishTraps) {
        for (const trap of item.vinglishTraps) {
          if (ans.toLowerCase().includes(trap.toLowerCase()) && !vHits.some((v) => v.original.toLowerCase() === trap.toLowerCase())) {
            vHits.push({
              original: trap,
              better: item.reference,
              reason: "Cụm từ dịch thô Vinglish — hãy dùng cách diễn đạt tự nhiên hơn.",
            });
          }
        }
      }
      vinglish.push(...vHits);

      const res = gradeWritingText(ans, 10, item.keywords);
      let adjusted = res.ratio - vHits.length * 0.14;
      adjusted = Math.max(0, Math.min(1, adjusted));
      sumRatio += adjusted;

      if (adjusted >= 0.8) {
        strengths.push(`Câu ${idx + 1}: Diễn đạt tự nhiên, đủ từ khóa kỹ thuật.`);
      } else {
        improvements.push(
          `Câu ${idx + 1}: ${
            res.notes[0] ||
            (res.missing.length > 0
              ? `Còn thiếu ý/từ khóa: ${res.missing.slice(0, 3).join(", ")}.`
              : "Cần diễn đạt tự nhiên hơn.")
          }`
        );
      }
      refLines.push(`${idx + 1}. ${item.reference}`);
    }

    const avgRatio = sumRatio / part.translations.length;
    const score = Math.round(avgRatio * part.maxScore);
    return {
      grade: {
        partId: part.id,
        title: part.title,
        score,
        maxScore: part.maxScore,
        feedback:
          score >= part.maxScore * 0.8
            ? "Dịch tự nhiên, dùng đúng thuật ngữ QA và tránh tốt bẫy Vinglish."
            : "Một số câu còn thiếu từ khóa chuyên ngành hoặc bị ảnh hưởng cấu trúc tiếng Việt.",
        strengths,
        improvements,
        nativeSuggestion: refLines.join("\n"),
      },
      vinglish,
    };
  }

  if (part.type === "roleplay" && part.roleplayTurns) {
    const replies = payload.roleplayReplies[part.id] || [];
    let sumRatio = 0;
    const strengths: string[] = [];
    const improvements: string[] = [];
    const samples: string[] = [];

    part.roleplayTurns.forEach((turn, idx) => {
      const reply = replies[idx] || "";
      const vHits = detectVinglish(reply);
      vinglish.push(...vHits);
      const res = gradeWritingText(reply, 20, turn.expectedKeywords);
      const hasPoliteTone =
        /\b(thanks|understand|appreciate|happy to|recommend|fair point|let's|could we|together)\b/i.test(
          reply
        );
      let r = res.ratio + (hasPoliteTone && countWords(reply) >= 14 ? 0.08 : 0) - vHits.length * 0.12;
      r = Math.max(0, Math.min(1, r));
      sumRatio += r;

      if (r >= 0.78) {
        strengths.push(`Lượt ${idx + 1} (${turn.speaker}): Xử lý thuyết phục, giữ thái độ chuyên nghiệp.`);
      } else {
        improvements.push(
          `Lượt ${idx + 1}: ${
            res.notes[0] ||
            `Bổ sung lập luận về: ${res.missing.slice(0, 3).join(", ")}.`
          }`
        );
      }
      samples.push(`Lượt ${idx + 1}: "${turn.sampleReply}"`);
    });

    const score = Math.round((sumRatio / part.roleplayTurns.length) * part.maxScore);
    return {
      grade: {
        partId: part.id,
        title: part.title,
        score,
        maxScore: part.maxScore,
        feedback:
          score >= part.maxScore * 0.8
            ? "Phản biện bình tĩnh, dựa trên bằng chứng kỹ thuật & tác động kinh doanh chuẩn Senior."
            : "Cần tăng cường bằng chứng kỹ thuật (trace/logs/gates) và lập luận Business Impact ở các lượt đối đáp.",
        strengths,
        improvements,
        nativeSuggestion: samples.join("\n\n"),
      },
      vinglish,
    };
  }

  // writing, pr_review, interview
  const prompts = part.writingPrompts || [];
  let sumRatio = 0;
  const strengths: string[] = [];
  const improvements: string[] = [];
  const samples: string[] = [];

  for (const wp of prompts) {
    const ans = payload.writings[wp.id] || "";
    const vHits = detectVinglish(ans);
    vinglish.push(...vHits);
    const res = gradeWritingText(ans, wp.minWords, wp.requiredConcepts, wp.maxWords);

    let r = res.ratio - vHits.length * 0.1;
    // Extra check for ENG-06: require >= 5 question marks / numbered questions
    if (wp.id === "w-06-questions") {
      const qCount = (ans.match(/\?/g) || []).length;
      if (qCount < 5) {
        r *= 0.78;
        improvements.push(`Mới có ${qCount}/5 dấu hỏi (?) — đề bài yêu cầu đặt ít nhất 5 câu hỏi sắc bén.`);
      } else {
        strengths.push(`Đặt đủ ${qCount} câu hỏi bao phủ các góc nhìn Shift-Left QA.`);
      }
    }
    // Extra check for ENG-04 PR labels
    if (part.type === "pr_review") {
      const expectedLabel = wp.requiredConcepts[0];
      if (!ans.toLowerCase().includes(expectedLabel)) {
        r *= 0.72;
        improvements.push(`${wp.label}: Thiếu nhãn chuẩn \`${expectedLabel}\` ở đầu PR comment.`);
      }
    }

    r = Math.max(0, Math.min(1, r));
    sumRatio += r;

    if (r >= 0.78) {
      strengths.push(`${wp.label}: Đạt yêu cầu về cấu trúc & chiều sâu kỹ thuật.`);
    } else {
      const reason =
        res.notes.join(" ") ||
        (res.missing.length > 0
          ? `Nên bổ sung ý về: ${res.missing.slice(0, 4).join(", ")}.`
          : "Cần chi tiết và tự nhiên hơn.");
      improvements.push(`${wp.label}: ${reason}`);
    }
    samples.push(`[${wp.label}]\n${wp.sampleAnswer}`);
  }

  const avgRatio = prompts.length > 0 ? sumRatio / prompts.length : 0;
  const score = Math.round(avgRatio * part.maxScore);

  return {
    grade: {
      partId: part.id,
      title: part.title,
      score,
      maxScore: part.maxScore,
      feedback:
        score >= part.maxScore * 0.8
          ? "Trình bày rõ ràng, chuẩn thuật ngữ Senior QA và đáp ứng đầy đủ tiêu chí Jira."
          : "Đã nắm khung chính nhưng cần bổ sung chi tiết kỹ thuật hoặc tối ưu độ tự nhiên.",
      strengths,
      improvements,
      nativeSuggestion: samples.join("\n\n"),
    },
    vinglish,
  };
}

export function evaluateOffline(
  module: LearningModule,
  payload: TestSubmissionPayload
): TestAttemptResult {
  const allVinglish: { original: string; better: string; reason: string }[] = [];
  let parts: PartGrade[] = [];
  let totalScore = 0;

  // Special 4-criterion breakdown for ENG-08 Capstone Mock Interview
  if (module.id === "ENG-08" && module.capstoneCriteria) {
    const mainPart = module.testParts[0];
    const { grade, vinglish } = gradePartOffline(mainPart, payload);
    allVinglish.push(...vinglish);

    const answers = (mainPart.writingPrompts || []).map((p) => payload.writings[p.id] || "");
    const combined = answers.join(" ");
    const totalWords = countWords(combined);
    const baseRatio = grade.score / mainPart.maxScore;

    const clarityScore = Math.round(
      Math.min(25, (baseRatio * 0.75 + Math.min(1, totalWords / 210) * 0.25) * 25)
    );
    const techKeywords = ["edi", "hl7", "playwright", "pom", "fixture", "storagestate", "codeql", "trivy", "idor", "80/20", "guardrail", "trace"];
    const techHits = techKeywords.filter((k) => combined.toLowerCase().includes(k)).length;
    const techScore = Math.round(Math.min(25, (techHits / 7) * 25));

    const starAns = payload.writings["int-3"] || "";
    const starHits = ["situation", "task", "action", "result"].filter((k) =>
      matchConcept(starAns.toLowerCase(), k)
    ).length;
    const hasMetrics = /\d+%|\bzero\b|\b0\b|\b80%\b|\b5 years\b/i.test(combined);
    const starScore = Math.round(
      Math.min(25, ((starHits / 4) * 0.75 + (hasMetrics ? 0.25 : 0)) * 25)
    );

    const engPenalty = Math.min(10, allVinglish.length * 3 + (hasVietnameseDiacritics(combined) ? 8 : 0));
    const engScore = Math.max(0, Math.round(Math.min(25, baseRatio * 25) - engPenalty));

    totalScore = clarityScore + techScore + starScore + engScore;
    parts = [
      {
        partId: "clarity",
        title: "Tiêu chí 1: Clarity & Structure (90s Pitch & Câu hỏi ngược)",
        score: clarityScore,
        maxScore: 25,
        feedback:
          clarityScore >= 20
            ? "Trả lời mạch lạc, kiểm soát tốt cấu trúc 5 câu phỏng vấn."
            : "Cần mở rộng độ đầy đủ ở các câu trả lời và giữ bố cục gọn gàng.",
        strengths: grade.strengths.slice(0, 2),
        improvements: grade.improvements.slice(0, 2),
      },
      {
        partId: "tech_depth",
        title: "Tiêu chí 2: Technical Depth (EDI/HL7, Playwright, AI, DevSecOps)",
        score: techScore,
        maxScore: 25,
        feedback: `Đã đề cập ${techHits} nhóm từ khóa kỹ thuật chiều sâu (EDI/HL7, POM, storageState, Agentic 80/20, CodeQL/Trivy).`,
        strengths: techHits >= 5 ? ["Chiều sâu thực chiến chuẩn Senior Healthcare QA."] : [],
        improvements: techHits < 5 ? ["Nhấn mạnh thêm kiến trúc playwright-demo, 80/20 guardrails và Trivy/CodeQL."] : [],
      },
      {
        partId: "star",
        title: "Tiêu chí 3: STAR Structure & Quantifiable Impact",
        score: starScore,
        maxScore: 25,
        feedback: hasMetrics
          ? "Có con số đo lường tác động kinh doanh (metrics) giúp câu chuyện STAR thuyết phục."
          : "Nên bổ sung con số định lượng (vd: giảm 80% lỗi EDI, 0 High alerts) vào phần Result.",
        strengths: starHits >= 3 ? ["Kể chuyện Q3 bám sát khung Situation–Task–Action–Result."] : [],
        improvements: starHits < 3 ? ["Trình bày rõ 4 bước Situation, Task, Action, Result ở Q3."] : [],
      },
      {
        partId: "workplace_eng",
        title: "Tiêu chí 4: Natural Workplace English",
        score: engScore,
        maxScore: 25,
        feedback:
          allVinglish.length === 0
            ? "Không phát hiện lỗi Vinglish phổ biến — văn phong tự tin, chuyên nghiệp."
            : `Phát hiện ${allVinglish.length} điểm diễn đạt kiểu Vinglish cần chỉnh sửa.`,
        strengths: [],
        improvements: grade.improvements.slice(2),
        nativeSuggestion: grade.nativeSuggestion,
      },
    ];
  } else {
    for (const part of module.testParts) {
      const { grade, vinglish } = gradePartOffline(part, payload);
      parts.push(grade);
      totalScore += grade.score;
      allVinglish.push(...vinglish);
    }
  }

  // Deduplicate Vinglish hits
  const uniqueVinglish = Array.from(
    new Map(allVinglish.map((v) => [v.original.toLowerCase(), v])).values()
  );

  const passed = totalScore >= 80;
  return {
    id: `att-${Date.now()}`,
    moduleId: module.id,
    jiraKey: module.jiraKey,
    timestamp: new Date().toISOString(),
    totalScore: Math.min(100, Math.max(0, totalScore)),
    passed,
    graderMode: "offline-rubric",
    summaryFeedback: passed
      ? `Chúc mừng! Bạn đạt ${totalScore}/100 (≥ 80) — đã vượt qua Pass Gate của ${module.id} (${module.jiraKey}) và đủ điều kiện kéo Done trên Jira!`
      : `Bạn đạt ${totalScore}/100 (cần ≥ 80/100 để kéo Done ${module.jiraKey}). Hãy xem góp ý từng phần và so sánh với Native Reference bên dưới rồi thi lại nhé!`,
    vinglishCaught: uniqueVinglish,
    parts,
  };
}
